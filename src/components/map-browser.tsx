"use client";

import dynamic from "next/dynamic";
import { useMemo } from "react";
import { FilterButton } from "@/components/filter-button";
import { SearchBox } from "@/components/search-box";
import { useFilters } from "@/hooks/use-filters";
import { useOrigin } from "@/hooks/use-origin";
import { availableCuisines, selectRestaurants, toQueryString } from "@/lib/filters";
import type { Restaurant } from "@/lib/types";

// Leaflet needs `window`, so it cannot run on the server. Loading it separately
// also keeps it out of the JavaScript for the list and detail pages.
const RestaurantMap = dynamic(() => import("@/components/restaurant-map"), {
  ssr: false,
  loading: () => <p className="absolute inset-0 m-auto h-6 text-center text-muted">Loading map…</p>,
});

export function MapBrowser({ restaurants }: { restaurants: Restaurant[] }) {
  const { filters, updateFilters } = useFilters();
  const { coordinates } = useOrigin();

  const cuisines = useMemo(() => availableCuisines(restaurants), [restaurants]);
  const results = useMemo(
    () => selectRestaurants(restaurants, filters, coordinates),
    [restaurants, filters, coordinates],
  );

  return (
    // `isolate` keeps Leaflet's high z-index values below the site header.
    <div className="relative isolate flex-1">
      <RestaurantMap restaurants={results} queryString={toQueryString(filters)} />
      {/* Clicks pass through the gaps to the map; the controls opt back in. */}
      <div className="pointer-events-none absolute inset-x-4 top-4 z-[1000] mx-auto flex max-w-2xl gap-2 *:pointer-events-auto">
        <SearchBox
          initialValue={filters.query}
          onSearch={(query) => updateFilters({ query })}
        />
        <FilterButton filters={filters} cuisines={cuisines} onApply={updateFilters} />
      </div>
    </div>
  );
}
