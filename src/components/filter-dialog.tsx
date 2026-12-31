"use client";

import { Check } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { activeFilterCount, type Filters } from "@/lib/filters";
import { PRICE_RANGES } from "@/lib/types";

type Choices = Pick<Filters, "cuisines" | "prices">;

interface FilterDialogProps {
  initial: Choices;
  cuisines: string[];
  onApply: (choices: Choices) => void;
  onClose: () => void;
}

function toggle<T>(items: T[], item: T): T[] {
  return items.includes(item) ? items.filter((i) => i !== item) : [...items, item];
}

/** A bottom sheet on phones and a centred dialog on wider screens. */
export function FilterDialog({ initial, cuisines, onApply, onClose }: FilterDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  // A draft: nothing changes on the page until Apply, as in the Flutter app.
  const [draft, setDraft] = useState<Choices>({
    cuisines: initial.cuisines,
    prices: initial.prices,
  });
  const count = activeFilterCount(draft);

  // The browser's own modal gives us the focus trap, Escape and backdrop.
  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);

  const close = () => dialog.current?.close();

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        // Only the backdrop reports the dialog itself as the target.
        if (event.target === event.currentTarget) close();
      }}
      className="m-0 mt-auto max-h-[90dvh] w-full max-w-none rounded-t-2xl bg-white text-ink backdrop:bg-black/50 md:m-auto md:max-w-lg md:rounded-2xl"
    >
      <div className="flex max-h-[90dvh] flex-col">
        <div className="flex items-center justify-between border-b border-line p-4">
          <h2 id={titleId} className="text-xl font-semibold">
            Filter Restaurants
          </h2>
          <button
            type="button"
            onClick={() => setDraft({ cuisines: [], prices: [] })}
            className="rounded px-2 py-1 font-medium text-brand"
          >
            Clear All
          </button>
        </div>

        <div className="flex flex-col gap-6 overflow-y-auto p-4">
          <fieldset>
            <legend className="mb-3 font-semibold">Cuisine Type</legend>
            <div className="flex flex-wrap gap-2">
              {cuisines.map((cuisine) => (
                <Chip
                  key={cuisine}
                  label={cuisine}
                  isSelected={draft.cuisines.includes(cuisine)}
                  onToggle={() =>
                    setDraft({ ...draft, cuisines: toggle(draft.cuisines, cuisine) })
                  }
                />
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-3 font-semibold">Price Range</legend>
            <div className="flex flex-wrap gap-2">
              {PRICE_RANGES.map(({ symbol, label }) => (
                <Chip
                  key={symbol}
                  label={`${symbol} ${label}`}
                  isSelected={draft.prices.includes(symbol)}
                  onToggle={() => setDraft({ ...draft, prices: toggle(draft.prices, symbol) })}
                />
              ))}
            </div>
          </fieldset>
        </div>

        <div className="flex gap-3 border-t border-line p-4">
          <button type="button" onClick={close} className="button-outline flex-1">
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onApply(draft);
              close();
            }}
            className="button-primary flex-1"
          >
            Apply{count > 0 && ` (${count})`}
          </button>
        </div>
      </div>
    </dialog>
  );
}

interface ChipProps {
  label: string;
  isSelected: boolean;
  onToggle: () => void;
}

/** A real checkbox, hidden visually, so keyboards and screen readers work as normal. */
function Chip({ label, isSelected, onToggle }: ChipProps) {
  return (
    <label
      className={`flex min-h-10 cursor-pointer items-center gap-1 rounded-lg border px-3 py-1.5 text-sm has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand ${
        isSelected ? "border-brand bg-brand/15" : "border-line"
      }`}
    >
      <input type="checkbox" checked={isSelected} onChange={onToggle} className="sr-only" />
      {isSelected && <Check aria-hidden="true" className="size-4 text-brand" />}
      {label}
    </label>
  );
}
