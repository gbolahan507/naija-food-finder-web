import { distanceInMiles } from "./distance";
import {
  PRICE_RANGES,
  type Coordinates,
  type PriceRange,
  type Restaurant,
  type RestaurantWithDistance,
} from "./types";

export const SORT_OPTIONS = ["distance", "rating", "name", "reviews"] as const;
export type SortOption = (typeof SORT_OPTIONS)[number];

export interface Filters {
  query: string;
  cuisines: string[];
  prices: PriceRange[];
  sort: SortOption;
}

export const EMPTY_FILTERS: Filters = {
  query: "",
  cuisines: [],
  prices: [],
  sort: "distance",
};

const isPriceRange = (value: string): value is PriceRange =>
  PRICE_RANGES.some((price) => price.symbol === value);

const isSortOption = (value: string | null): value is SortOption =>
  SORT_OPTIONS.some((option) => option === value);

/** The URL is user input, so unknown prices and sorts are dropped. */
export function parseFilters(params: Pick<URLSearchParams, "get" | "getAll">): Filters {
  const sort = params.get("sort");
  return {
    query: params.get("q") ?? "",
    cuisines: [...new Set(params.getAll("cuisine"))],
    prices: [...new Set(params.getAll("price"))].filter(isPriceRange),
    sort: isSortOption(sort) ? sort : "distance",
  };
}

/** Returns "" or "?q=...". Defaults are left out to keep links short. */
export function toQueryString(filters: Filters): string {
  const params = new URLSearchParams();
  if (filters.query) params.set("q", filters.query);
  filters.cuisines.forEach((cuisine) => params.append("cuisine", cuisine));
  filters.prices.forEach((price) => params.append("price", price));
  if (filters.sort !== "distance") params.set("sort", filters.sort);
  const text = params.toString();
  return text ? `?${text}` : "";
}

/** Counts filter groups in use, like the badge in the Flutter app. */
export function activeFilterCount({ cuisines, prices }: Pick<Filters, "cuisines" | "prices">) {
  return Number(cuisines.length > 0) + Number(prices.length > 0);
}

export function availableCuisines(restaurants: Restaurant[]): string[] {
  return [...new Set(restaurants.flatMap((r) => r.cuisineTypes))].sort();
}

function matchesQuery(restaurant: Restaurant, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return [
    restaurant.name,
    restaurant.address,
    restaurant.city,
    restaurant.cuisineTypes.join(" "),
  ].some((field) => field.toLowerCase().includes(needle));
}

/** Highest first, with unknown (null) values last. */
const descending = (a: number | null, b: number | null) => (b ?? -1) - (a ?? -1);

const byName = (a: Restaurant, b: Restaurant) => a.name.localeCompare(b.name, "en-GB");

const COMPARE: Record<
  SortOption,
  (a: RestaurantWithDistance, b: RestaurantWithDistance) => number
> = {
  distance: (a, b) => a.distance - b.distance,
  rating: (a, b) => descending(a.rating, b.rating),
  name: byName,
  reviews: (a, b) => descending(a.reviewCount, b.reviewCount),
};

/** Search, filter, measure and sort. Pure: same inputs, same output. */
export function selectRestaurants(
  restaurants: Restaurant[],
  filters: Filters,
  origin: Coordinates,
): RestaurantWithDistance[] {
  return restaurants
    .filter(
      (r) =>
        matchesQuery(r, filters.query) &&
        (filters.cuisines.length === 0 ||
          filters.cuisines.some((cuisine) => r.cuisineTypes.includes(cuisine))) &&
        (filters.prices.length === 0 ||
          (r.priceRange !== null && filters.prices.includes(r.priceRange))),
    )
    .map((r) => ({ ...r, distance: distanceInMiles(origin, r) }))
    .sort((a, b) => COMPARE[filters.sort](a, b) || byName(a, b));
}
