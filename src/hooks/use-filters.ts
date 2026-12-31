"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";
import { parseFilters, toQueryString, type Filters } from "@/lib/filters";

/**
 * The URL is the single source of truth for search, filters and sort.
 * replaceState updates it without a server request or a history entry per change;
 * Next.js keeps useSearchParams in sync with it.
 */
export function useFilters() {
  const searchParams = useSearchParams();
  const filters = useMemo(() => parseFilters(searchParams), [searchParams]);

  const updateFilters = useCallback((changes: Partial<Filters>) => {
    // Read the live URL, not the rendered value, so quick changes don't overwrite each other.
    const current = parseFilters(new URLSearchParams(window.location.search));
    const next = toQueryString({ ...current, ...changes });
    window.history.replaceState(null, "", `${window.location.pathname}${next}`);
  }, []);

  return { filters, updateFilters };
}
