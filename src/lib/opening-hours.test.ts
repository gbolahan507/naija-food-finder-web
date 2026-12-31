import { describe, expect, it } from "vitest";
import { getOpenStatus, ukDayAndMinutes } from "./opening-hours";
import type { DayHours } from "./types";

// 4 to 10 January 2027 is a Monday to Sunday, in winter (UK time = UTC).
const hours: DayHours[] = [
  { day: "Monday", isClosed: true },
  { day: "Tuesday", openTime: "12:00", closeTime: "23:00" },
  { day: "Wednesday", openTime: "12:00", closeTime: "00:00" },
  { day: "Thursday", openTime: "12:00", closeTime: "23:00" },
  { day: "Friday", openTime: "13:00", closeTime: "02:00" },
  { day: "Saturday", openTime: "13:00", closeTime: "02:00" },
  { day: "Sunday", openTime: "13:00", closeTime: "02:00" },
];

describe("getOpenStatus", () => {
  it.each([
    ["before opening", "2027-01-05T11:59Z", false, "Closed · Opens 12:00"],
    ["at opening time", "2027-01-05T12:00Z", true, "Open · Closes 23:00"],
    ["30 minutes before closing", "2027-01-05T22:30Z", true, "Open · Closes 23:00"],
    ["29 minutes before closing", "2027-01-05T22:31Z", true, "Closing soon · Closes 23:00"],
    ["at closing time", "2027-01-05T23:00Z", false, "Closed"],
    ["just before a midnight close", "2027-01-06T23:59Z", true, "Closing soon · Closes 00:00"],
    ["just after a midnight close", "2027-01-07T00:00Z", false, "Closed · Opens 12:00"],
    ["after midnight, in yesterday's session", "2027-01-09T01:00Z", true, "Open · Closes 02:00"],
    ["Sunday's session on a closed Monday", "2027-01-04T01:00Z", true, "Open · Closes 02:00"],
    ["a closed day", "2027-01-04T15:00Z", false, "Closed today"],
  ])("%s", (_, time, isOpen, text) => {
    expect(getOpenStatus(hours, new Date(time))).toEqual({ isOpen, text });
  });

  it("is null when hours are unknown", () => {
    expect(getOpenStatus(null, new Date())).toBeNull();
  });
});

describe("ukDayAndMinutes", () => {
  it("uses British Summer Time in summer", () => {
    expect(ukDayAndMinutes(new Date("2027-07-05T23:30Z"))).toEqual({ day: "Tuesday", minutes: 30 });
  });
});
