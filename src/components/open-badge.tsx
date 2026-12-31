"use client";

import { useNow } from "@/hooks/use-now";
import { getOpenStatus } from "@/lib/opening-hours";
import type { DayHours } from "@/lib/types";

export function OpenBadge({ hours }: { hours: DayHours[] | null }) {
  const now = useNow();
  const status = now && getOpenStatus(hours, now);
  if (!status) return null;

  return (
    <span
      className={`rounded px-2 py-1 text-xs font-semibold text-white ${
        status.isOpen ? "bg-open" : "bg-closed"
      }`}
    >
      {status.isOpen ? "Open Now" : "Closed"}
    </span>
  );
}
