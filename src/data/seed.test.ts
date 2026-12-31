import { describe, expect, it } from "vitest";
import { DAYS } from "@/lib/types";
import { SEED_RESTAURANTS } from "./seed";

it("has unique, URL-safe ids", () => {
  const ids = SEED_RESTAURANTS.map((r) => r.id);
  expect(new Set(ids).size).toBe(ids.length);
  ids.forEach((id) => expect(id).toMatch(/^[a-z0-9-]+$/));
});

describe.each(SEED_RESTAURANTS)("$name", (restaurant) => {
  it("is inside the UK", () => {
    expect(restaurant.latitude).toBeGreaterThan(49.8);
    expect(restaurant.latitude).toBeLessThan(60.9);
    expect(restaurant.longitude).toBeGreaterThan(-8.7);
    expect(restaurant.longitude).toBeLessThan(1.8);
  });

  it("has no placeholder phone number", () => {
    if (restaurant.phone) {
      expect(restaurant.phone).toMatch(/^\+44 [\d ]+$/);
      expect(restaurant.phone).not.toMatch(/(123456|234567|345678|456789)$/);
    }
  });

  it("lists every day in order, with valid times", () => {
    if (!restaurant.openingHours) return;
    expect(restaurant.openingHours.map((h) => h.day)).toEqual(DAYS);
    for (const entry of restaurant.openingHours) {
      if (entry.isClosed) continue;
      expect(entry.openTime).toMatch(/^([01]\d|2[0-3]):[0-5]\d$/);
      expect(entry.closeTime).toMatch(/^([01]\d|2[0-3]):[0-5]\d$/);
    }
  });
});
