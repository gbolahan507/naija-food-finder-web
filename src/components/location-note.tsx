"use client";

import { LocateFixed } from "lucide-react";
import { requestLocation, useOrigin } from "@/hooks/use-origin";

const NOTES = {
  default: "Distances from central London",
  locating: "Finding your location…",
  located: "Distances from your location",
  failed: "Location unavailable, using central London",
};

/** Asks for location only when the visitor clicks, not on page load. */
export function LocationNote() {
  const { status } = useOrigin();
  return (
    <p className="flex flex-wrap items-center gap-x-2">
      <span role="status">{NOTES[status]}</span>
      {status !== "located" && (
        <button
          type="button"
          onClick={requestLocation}
          disabled={status === "locating"}
          className="flex items-center gap-1 rounded py-2 font-semibold text-brand disabled:opacity-60"
        >
          <LocateFixed aria-hidden="true" className="size-4" />
          Use my location
        </button>
      )}
    </p>
  );
}
