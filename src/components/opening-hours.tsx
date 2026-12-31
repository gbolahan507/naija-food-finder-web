"use client";

import { ChevronDown, Clock } from "lucide-react";
import { useNow } from "@/hooks/use-now";
import { getOpenStatus, ukDayAndMinutes } from "@/lib/opening-hours";
import type { DayHours } from "@/lib/types";

/** <details> gives an accessible expand/collapse without any state. */
export function OpeningHours({ hours }: { hours: DayHours[] }) {
  const now = useNow();
  const status = now && getOpenStatus(hours, now);
  const today = now && ukDayAndMinutes(now).day;

  return (
    <details className="group rounded-xl border border-line">
      <summary className="flex cursor-pointer list-none items-center gap-3 rounded-xl p-4 font-semibold [&::-webkit-details-marker]:hidden">
        <Clock
          aria-hidden="true"
          className={`size-6 ${status && !status.isOpen ? "text-closed" : "text-brand"}`}
        />
        {status?.text ?? "See opening hours"}
        <ChevronDown
          aria-hidden="true"
          className="ml-auto size-5 text-muted transition-transform group-open:rotate-180"
        />
      </summary>
      <dl className="border-t border-line p-4 text-sm">
        {hours.map((entry) => (
          <div
            key={entry.day}
            className={`flex justify-between py-1.5 ${
              entry.day === today ? "font-semibold text-brand" : ""
            }`}
          >
            <dt>{entry.day}</dt>
            <dd className={entry.isClosed ? "text-closed" : ""}>
              {entry.isClosed ? "Closed" : `${entry.openTime} - ${entry.closeTime}`}
            </dd>
          </div>
        ))}
      </dl>
    </details>
  );
}
