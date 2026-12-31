"use client";

import { useOrigin } from "@/hooks/use-origin";
import { distanceInMiles } from "@/lib/distance";
import type { Coordinates } from "@/lib/types";

export function DistanceAway({ to }: { to: Coordinates }) {
  const { coordinates, status } = useOrigin();
  return (
    <p className="mt-2 text-sm font-semibold text-brand">
      {distanceInMiles(coordinates, to).toFixed(1)} miles from{" "}
      {status === "located" ? "you" : "central London"}
    </p>
  );
}
