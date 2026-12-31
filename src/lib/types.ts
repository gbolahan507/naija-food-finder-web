export const PRICE_RANGES = [
  { symbol: "£", label: "Budget-friendly" },
  { symbol: "££", label: "Moderate" },
  { symbol: "£££", label: "Expensive" },
  { symbol: "££££", label: "Luxury" },
] as const;

export type PriceRange = (typeof PRICE_RANGES)[number]["symbol"];

export const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;

export type Day = (typeof DAYS)[number];

/** Times are 24-hour "HH:mm" in UK time. A close time at or before the open time means the next day. */
export type DayHours =
  | { day: Day; isClosed: true }
  | { day: Day; isClosed?: false; openTime: string; closeTime: string };

export interface Coordinates {
  latitude: number;
  longitude: number;
}

/**
 * Mirrors the Flutter app's Restaurant model. Unknown values are null so the UI
 * can hide them. Distance and open/closed are calculated, never stored.
 */
export interface Restaurant extends Coordinates {
  id: string;
  name: string;
  address: string;
  city: string;
  cuisineTypes: string[];
  rating: number | null;
  reviewCount: number | null;
  priceRange: PriceRange | null;
  hasDelivery: boolean;
  hasTakeaway: boolean;
  openingHours: DayHours[] | null;
  phone: string | null;
  website: string | null;
  imageUrl: string | null;
}

export type RestaurantWithDistance = Restaurant & { distance: number };
