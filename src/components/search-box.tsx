"use client";

import { Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const DEBOUNCE_MS = 250;

interface SearchBoxProps {
  initialValue: string;
  onSearch: (query: string) => void;
}

/** Keeps typing instant with local state, and reports the text once typing pauses. */
export function SearchBox({ initialValue, onSearch }: SearchBoxProps) {
  const [text, setText] = useState(initialValue);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const input = useRef<HTMLInputElement>(null);

  // Without this, a pending search could change the URL of the next page.
  useEffect(() => () => clearTimeout(timer.current), []);

  function change(value: string, delay = DEBOUNCE_MS) {
    setText(value);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => onSearch(value), delay);
  }

  return (
    <div role="search" className="relative w-full md:w-auto md:flex-1">
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-brand"
      />
      <input
        ref={input}
        type="text"
        aria-label="Search restaurants"
        placeholder="Search restaurants, cuisines..."
        value={text}
        onChange={(event) => change(event.target.value)}
        className="h-12 w-full rounded-xl border border-line bg-white px-11 placeholder:text-muted"
      />
      {text && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            change("", 0);
            input.current?.focus();
          }}
          className="absolute right-0 top-0 flex size-12 items-center justify-center rounded-xl text-muted"
        >
          <X aria-hidden="true" className="size-5" />
        </button>
      )}
    </div>
  );
}
