"use client";

import { useSyncExternalStore } from "react";
import { CENTRAL_LONDON } from "@/lib/distance";
import type { Coordinates } from "@/lib/types";

interface OriginState {
  coordinates: Coordinates;
  status: "default" | "locating" | "located" | "failed";
}

const DEFAULT_STATE: OriginState = { coordinates: CENTRAL_LONDON, status: "default" };

// Lives outside React so the location survives moving between list, map and
// detail pages. It stays in memory and is never stored or sent anywhere.
let state = DEFAULT_STATE;
const listeners = new Set<() => void>();

function setState(next: OriginState) {
  state = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function requestLocation() {
  if (!("geolocation" in navigator)) {
    setState({ ...state, status: "failed" });
    return;
  }
  setState({ ...state, status: "locating" });
  navigator.geolocation.getCurrentPosition(
    ({ coords }) =>
      setState({
        coordinates: { latitude: coords.latitude, longitude: coords.longitude },
        status: "located",
      }),
    () => setState({ coordinates: CENTRAL_LONDON, status: "failed" }),
    { timeout: 10_000 },
  );
}

/** Where distances are measured from: the visitor if they agree, else central London. */
export function useOrigin(): OriginState {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => DEFAULT_STATE,
  );
}
