"use client";

import { ListFilter } from "lucide-react";
import { useState } from "react";
import { FilterDialog } from "@/components/filter-dialog";
import { activeFilterCount, type Filters } from "@/lib/filters";

interface FilterButtonProps {
  filters: Filters;
  cuisines: string[];
  onApply: (changes: Pick<Filters, "cuisines" | "prices">) => void;
}

export function FilterButton({ filters, cuisines, onApply }: FilterButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const count = activeFilterCount(filters);

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => setIsOpen(true)}
        className="flex h-12 items-center gap-2 rounded-xl border border-line bg-white px-4 font-medium"
      >
        <ListFilter aria-hidden="true" className="size-5 text-brand" />
        Filters
        {count > 0 && (
          <span className="flex size-5 items-center justify-center rounded-full bg-closed text-xs font-bold text-white">
            {count}
          </span>
        )}
      </button>
      {/* Mounted only while open, so it always starts from the applied filters. */}
      {isOpen && (
        <FilterDialog
          initial={filters}
          cuisines={cuisines}
          onApply={onApply}
          onClose={() => setIsOpen(false)}
        />
      )}
    </>
  );
}
