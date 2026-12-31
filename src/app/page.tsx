import { Suspense } from "react";
import { RestaurantBrowser } from "@/components/restaurant-browser";
import { RestaurantGrid } from "@/components/restaurant-grid";
import { restaurantRepository } from "@/data/restaurant-repository";
import { CENTRAL_LONDON } from "@/lib/distance";
import { EMPTY_FILTERS, selectRestaurants } from "@/lib/filters";

export default async function HomePage() {
  const restaurants = await restaurantRepository.getAll();

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-4">
      <h1 className="sr-only">Nigerian and West African restaurants in the UK</h1>
      {/* This page is built once, before anyone's filters are known. The fallback puts
          the default list in the HTML, so it can be read before JavaScript loads. */}
      <Suspense
        fallback={
          <RestaurantGrid
            restaurants={selectRestaurants(restaurants, EMPTY_FILTERS, CENTRAL_LONDON)}
          />
        }
      >
        <RestaurantBrowser restaurants={restaurants} />
      </Suspense>
      <p className="mt-8 text-center text-sm text-muted">
        Demo data that may be out of date. Check with the restaurant before you travel.
        Food photos are stock images.
      </p>
    </main>
  );
}
