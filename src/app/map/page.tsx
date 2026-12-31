import type { Metadata } from "next";
import { Suspense } from "react";
import { MapBrowser } from "@/components/map-browser";
import { restaurantRepository } from "@/data/restaurant-repository";

export const metadata: Metadata = { title: "Map" };

export default async function MapPage() {
  const restaurants = await restaurantRepository.getAll();

  return (
    <main className="relative flex flex-1 flex-col">
      <h1 className="sr-only">Restaurant map</h1>
      <Suspense fallback={<p className="m-auto text-muted">Loading map…</p>}>
        <MapBrowser restaurants={restaurants} />
      </Suspense>
    </main>
  );
}
