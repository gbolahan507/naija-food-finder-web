import { DAYS, type Day, type DayHours } from "./types";

const MINUTES_PER_DAY = 24 * 60;
const CLOSING_SOON_MINUTES = 30;

export interface OpenStatus {
  isOpen: boolean;
  text: string;
}

const ukClock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/London",
  weekday: "long",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** The visitor may be abroad, but the restaurants are always on UK time. */
export function ukDayAndMinutes(now: Date): { day: Day; minutes: number } {
  const parts = Object.fromEntries(
    ukClock.formatToParts(now).map(({ type, value }) => [type, value]),
  );
  return {
    day: parts.weekday as Day,
    minutes: Number(parts.hour) * 60 + Number(parts.minute),
  };
}

function toMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

/** Null means the hours are unknown, so the UI shows no badge. */
export function getOpenStatus(hours: DayHours[] | null, now: Date): OpenStatus | null {
  if (!hours?.length) return null;

  const { day, minutes } = ukDayAndMinutes(now);
  const yesterday = DAYS[(DAYS.indexOf(day) + 6) % 7];

  // At 01:00 on Saturday, Friday's 13:00-02:00 session is still running,
  // so check yesterday's session (24 hours further along) as well as today's.
  const sessions = [
    { hours: hours.find((h) => h.day === yesterday), minutes: minutes + MINUTES_PER_DAY },
    { hours: hours.find((h) => h.day === day), minutes },
  ];

  for (const session of sessions) {
    if (!session.hours || session.hours.isClosed) continue;
    const { openTime, closeTime } = session.hours;
    const opens = toMinutes(openTime);
    let closes = toMinutes(closeTime);
    if (closes <= opens) closes += MINUTES_PER_DAY;

    if (session.minutes >= opens && session.minutes < closes) {
      const closingSoon = closes - session.minutes < CLOSING_SOON_MINUTES;
      return {
        isOpen: true,
        text: `${closingSoon ? "Closing soon" : "Open"} · Closes ${closeTime}`,
      };
    }
  }

  const today = sessions[1].hours;
  if (!today) return null;
  if (today.isClosed) return { isOpen: false, text: "Closed today" };
  const opensLater = minutes < toMinutes(today.openTime);
  return {
    isOpen: false,
    text: opensLater ? `Closed · Opens ${today.openTime}` : "Closed",
  };
}
