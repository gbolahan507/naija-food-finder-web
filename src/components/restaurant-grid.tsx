import { RestaurantCard } from "@/components/restaurant-card";
import type { RestaurantWithDistance } from "@/lib/types";

interface RestaurantGridProps {
  restaurants: RestaurantWithDistance[];
  /** Current filters, added to card links so "Back to restaurants" restores them. */
  queryString?: string;
}

export function RestaurantGrid({ restaurants, queryString = "" }: RestaurantGridProps) {
  return (
    <ul aria-label="Restaurants" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {restaurants.map((restaurant) => (
        <li key={restaurant.id}>
          <RestaurantCard restaurant={restaurant} queryString={queryString} />
        </li>
      ))}
    </ul>
  );
}
