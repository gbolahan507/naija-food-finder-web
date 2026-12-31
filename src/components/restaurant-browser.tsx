"use client";

import { SearchX } from "lucide-react";
import { useMemo, useState } from "react";
import { FilterButton } from "@/components/filter-button";
import { LocationNote } from "@/components/location-note";
import { RestaurantGrid } from "@/components/restaurant-grid";
import { SearchBox } from "@/components/search-box";
import { useFilters } from "@/hooks/use-filters";
import { useOrigin } from "@/hooks/use-origin";
import {
  activeFilterCount,
  availableCuisines,
  EMPTY_FILTERS,
  selectRestaurants,
  SORT_OPTIONS,
  toQueryString,
  type SortOption,
} from "@/lib/filters";
import type { Restaurant } from "@/lib/types";

const SORT_LABELS: Record<SortOption, string> = {
  distance: "Distance",
  rating: "Rating",
  name: "Name",
  reviews: "Reviews",
};

export function RestaurantBrowser({ restaurants }: { restaurants: Restaurant[] }) {
  const { filters, updateFilters } = useFilters();
  const { coordinates } = useOrigin();
  // Changing a component's key makes React recreate it. That is how Clear Filters
  // empties the search box, which keeps its own text while you type.
  const [clearCount, setClearCount] = useState(0);

  const cuisines = useMemo(() => availableCuisines(restaurants), [restaurants]);
  const results = useMemo(
    () => selectRestaurants(restaurants, filters, coordinates),
    [restaurants, filters, coordinates],
  );
  const isNarrowed = filters.query !== "" || activeFilterCount(filters) > 0;

  function clearFilters() {
    updateFilters({ ...EMPTY_FILTERS, sort: filters.sort });
    setClearCount((count) => count + 1);
  }

  return (
    <>
      <div className="flex flex-wrap gap-3">
        <SearchBox
          key={clearCount}
          // The URL updates just after this renders, so its query is still the old one.
          initialValue={clearCount === 0 ? filters.query : ""}
          onSearch={(query) => updateFilters({ query })}
        />
        <FilterButton filters={filters} cuisines={cuisines} onApply={updateFilters} />
        <label className="flex flex-1 items-center gap-2 rounded-xl border border-line bg-white px-3 md:flex-none">
          <span className="whitespace-nowrap text-sm text-muted">Sort by</span>
          <select
            value={filters.sort}
            onChange={(event) => updateFilters({ sort: event.target.value as SortOption })}
            className="h-12 flex-1 bg-transparent font-medium"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {SORT_LABELS[option]}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="my-3 flex flex-wrap items-center justify-between gap-x-4 text-sm text-muted">
        <p role="status" className="font-medium">
          {!isNarrowed && "Showing "}
          {results.length} {results.length === 1 ? "restaurant" : "restaurants"}
          {isNarrowed && " found"}
        </p>
        <LocationNote />
      </div>

      {results.length > 0 ? (
        <RestaurantGrid restaurants={results} queryString={toQueryString(filters)} />
      ) : (
        <div className="flex flex-col items-center gap-3 py-16 text-center">
          <SearchX aria-hidden="true" className="size-20 text-muted" />
          <h2 className="text-xl font-semibold">No restaurants found</h2>
          <p className="text-muted">
            {filters.query
              ? `No results for "${filters.query}". Try different keywords or filters.`
              : "Try adjusting your search or filters."}
          </p>
          <button type="button" onClick={clearFilters} className="button-primary mt-4">
            Clear Filters
          </button>
        </div>
      )}
    </>
  );
}
