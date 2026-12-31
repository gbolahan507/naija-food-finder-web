"use client";

import { useSyncExternalStore } from "react";

const MINUTE = 60_000;

function subscribe(onChange: () => void) {
  const timer = setInterval(onChange, MINUTE / 4);
  return () => clearInterval(timer);
}

// Rounded to the minute, so React only re-renders when the minute changes.
const currentMinute = () => Math.floor(Date.now() / MINUTE);

/**
 * The current time, or null while rendering on the server. Pages are built once
 * and served for days, so "open now" can only be worked out in the browser.
 */
export function useNow(): Date | null {
  const minute = useSyncExternalStore(subscribe, currentMinute, () => null);
  return minute === null ? null : new Date(minute * MINUTE);
}
