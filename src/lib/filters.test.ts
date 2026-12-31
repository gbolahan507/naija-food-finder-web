import { describe, expect, it } from "vitest";
import { CENTRAL_LONDON } from "./distance";
import {
  activeFilterCount,
  EMPTY_FILTERS,
  parseFilters,
  selectRestaurants,
  toQueryString,
  type Filters,
} from "./filters";
import type { Restaurant } from "./types";

function restaurant(overrides: Partial<Restaurant> & { id: string }): Restaurant {
  return {
    name: overrides.id,
    address: "1 High Street",
    city: "London",
    ...CENTRAL_LONDON,
    cuisineTypes: ["Nigerian"],
    rating: null,
    reviewCount: null,
    priceRange: null,
    hasDelivery: false,
    hasTakeaway: false,
    openingHours: null,
    phone: null,
    website: null,
    imageUrl: null,
    ...overrides,
  };
}

const restaurants = [
  restaurant({ id: "far", name: "Zuma Grill", city: "Luton", latitude: 51.88, longitude: -0.42, rating: 4.7, reviewCount: 3, priceRange: "£££" }),
  restaurant({ id: "near", name: "Buka", cuisineTypes: ["Nigerian", "Caribbean"], rating: 3.9, reviewCount: 144, priceRange: "£" }),
  restaurant({ id: "middle", name: "Akara House", address: "9 Station Road", latitude: 51.6, cuisineTypes: ["Tapas"] }),
];

const idsFor = (filters: Partial<Filters>) =>
  selectRestaurants(restaurants, { ...EMPTY_FILTERS, ...filters }, CENTRAL_LONDON).map((r) => r.id);

describe("search", () => {
  it.each([
    ["name", "buka", ["near"]],
    ["address", "station", ["middle"]],
    ["city", "LUTON", ["far"]],
    ["cuisine", "carib", ["near"]],
    ["surrounding spaces", "  buka ", ["near"]],
    ["no match", "sushi", []],
  ])("matches on %s", (_, query, expected) => {
    expect(idsFor({ query })).toEqual(expected);
  });
});

describe("filters", () => {
  it("matches any selected cuisine", () => {
    expect(idsFor({ cuisines: ["Tapas", "Caribbean"] })).toEqual(["near", "middle"]);
  });

  it("matches any selected price and leaves out unknown prices", () => {
    expect(idsFor({ prices: ["£", "£££"] })).toEqual(["near", "far"]);
  });

  it("requires every kind of filter to match", () => {
    expect(idsFor({ query: "luton", cuisines: ["Nigerian"], prices: ["£"] })).toEqual([]);
  });

  it("counts groups in use, not single choices", () => {
    expect(activeFilterCount({ cuisines: ["Tapas", "Nigerian"], prices: [] })).toBe(1);
    expect(activeFilterCount({ cuisines: ["Tapas"], prices: ["£"] })).toBe(2);
  });
});

describe("sort", () => {
  it.each([
    ["distance", ["near", "middle", "far"]],
    ["rating", ["far", "near", "middle"]],
    ["name", ["middle", "near", "far"]],
    ["reviews", ["near", "far", "middle"]],
  ] as const)("by %s, with unknown values last", (sort, expected) => {
    expect(idsFor({ sort })).toEqual(expected);
  });

  it("does not change the original list", () => {
    const before = restaurants.map((r) => r.id);
    idsFor({ sort: "name" });
    expect(restaurants.map((r) => r.id)).toEqual(before);
  });
});

describe("filters in the URL", () => {
  it("survives a round trip", () => {
    const filters: Filters = {
      query: "jollof & suya",
      cuisines: ["West African", "Tapas"],
      prices: ["£", "££££"],
      sort: "rating",
    };
    expect(parseFilters(new URLSearchParams(toQueryString(filters)))).toEqual(filters);
  });

  it("leaves out defaults", () => {
    expect(toQueryString(EMPTY_FILTERS)).toBe("");
  });

  it("ignores invalid and repeated values", () => {
    const params = new URLSearchParams("price=cheap&price=££&price=££&sort=magic");
    expect(parseFilters(params)).toEqual({ ...EMPTY_FILTERS, prices: ["££"] });
  });
});
