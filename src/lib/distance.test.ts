import { expect, it } from "vitest";
import { CENTRAL_LONDON, distanceInMiles } from "./distance";

it("is zero for the same place", () => {
  expect(distanceInMiles(CENTRAL_LONDON, CENTRAL_LONDON)).toBe(0);
});

it("measures London to Manchester as about 163 miles", () => {
  const manchester = { latitude: 53.4808, longitude: -2.2426 };
  expect(distanceInMiles(CENTRAL_LONDON, manchester)).toBeCloseTo(163, -1);
});
