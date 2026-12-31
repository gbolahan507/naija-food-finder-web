import { Globe, MapPin, Navigation, Phone, ShoppingBag, Star, Truck } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BackLink, BackLinkFallback } from "@/components/back-link";
import { DistanceAway } from "@/components/distance-away";
import { OpenBadge } from "@/components/open-badge";
import { OpeningHours } from "@/components/opening-hours";
import { RestaurantImage } from "@/components/restaurant-image";
import { ShareButton } from "@/components/share-button";
import { restaurantRepository } from "@/data/restaurant-repository";

// Build one static page per restaurant; any other id is a 404.
export const dynamicParams = false;

export async function generateStaticParams() {
  const restaurants = await restaurantRepository.getAll();
  return restaurants.map(({ id }) => ({ id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/restaurants/[id]">): Promise<Metadata> {
  const restaurant = await restaurantRepository.getById((await params).id);
  if (!restaurant) return {};
  return {
    title: restaurant.name,
    description: `${restaurant.name}, ${restaurant.address}, ${restaurant.city}. ${restaurant.cuisineTypes.join(", ")} food.`,
  };
}

export default async function RestaurantPage({ params }: PageProps<"/restaurants/[id]">) {
  const restaurant = await restaurantRepository.getById((await params).id);
  if (!restaurant) notFound();

  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${restaurant.latitude},${restaurant.longitude}`;

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 bg-white pb-8 md:my-6 md:overflow-hidden md:rounded-xl md:shadow-md">
      <div className="relative h-[250px]">
        <RestaurantImage src={restaurant.imageUrl} sizes="(min-width: 768px) 768px, 100vw" isMain />
        <div className="absolute inset-0 bg-linear-to-b from-transparent to-black/80" />
        <div className="absolute left-3 top-3">
          <Suspense fallback={<BackLinkFallback />}>
            <BackLink />
          </Suspense>
        </div>
        <h1 className="absolute inset-x-4 bottom-4 text-2xl font-bold text-white">
          {restaurant.name}
        </h1>
      </div>

      <div className="flex min-h-16 items-center gap-2 bg-surface p-4">
        {restaurant.rating !== null ? (
          <>
            <Star aria-hidden="true" className="size-7 fill-star text-star" />
            <span className="sr-only">Rated</span>
            <span className="text-2xl font-bold">{restaurant.rating.toFixed(1)}</span>
          </>
        ) : (
          <span className="text-muted">No rating yet</span>
        )}
        {restaurant.reviewCount !== null && (
          <span className="text-muted">({restaurant.reviewCount} reviews)</span>
        )}
        <span className="ml-auto">
          <OpenBadge hours={restaurant.openingHours} />
        </span>
      </div>

      <div className="flex flex-col gap-6 p-4">
        <ul aria-label="Cuisines and price" className="flex flex-wrap gap-2 text-sm font-semibold text-brand">
          {[...restaurant.cuisineTypes, restaurant.priceRange]
            .filter((label) => label !== null)
            .map((label) => (
              <li key={label} className="rounded-lg bg-brand/10 px-3 py-1.5">
                {label}
              </li>
            ))}
        </ul>

        <section>
          <h2 className="mb-2 flex items-center gap-2 text-lg font-bold">
            <MapPin aria-hidden="true" className="size-6 text-brand" />
            Location
          </h2>
          <p>{restaurant.address}</p>
          <p className="text-sm text-muted">{restaurant.city}</p>
          <DistanceAway to={{ latitude: restaurant.latitude, longitude: restaurant.longitude }} />
        </section>

        {(restaurant.hasDelivery || restaurant.hasTakeaway) && (
          <section className="border-t border-line pt-6">
            <h2 className="mb-3 text-lg font-bold">Services</h2>
            <ul className="flex flex-wrap gap-3 text-sm font-semibold">
              {restaurant.hasDelivery && (
                <li className="flex items-center gap-2 rounded-lg border border-open bg-open/10 px-3 py-2 text-open">
                  <Truck aria-hidden="true" className="size-5" />
                  Delivery Available
                </li>
              )}
              {restaurant.hasTakeaway && (
                <li className="flex items-center gap-2 rounded-lg border border-takeaway bg-takeaway/10 px-3 py-2 text-takeaway">
                  <ShoppingBag aria-hidden="true" className="size-5" />
                  Takeaway Available
                </li>
              )}
            </ul>
          </section>
        )}

        {restaurant.openingHours && (
          <section className="border-t border-line pt-6">
            <h2 className="mb-3 text-lg font-bold">Opening hours</h2>
            <OpeningHours hours={restaurant.openingHours} />
          </section>
        )}

        <div className="grid gap-3 border-t border-line pt-6 sm:grid-cols-2">
          {restaurant.phone && (
            <a href={`tel:${restaurant.phone.replaceAll(" ", "")}`} className="button-primary">
              <Phone aria-hidden="true" className="size-5" />
              Call Restaurant
            </a>
          )}
          <a href={directionsUrl} target="_blank" rel="noreferrer" className="button-outline">
            <Navigation aria-hidden="true" className="size-5" />
            Get Directions
          </a>
          {restaurant.website && (
            <a href={restaurant.website} target="_blank" rel="noreferrer" className="button-outline">
              <Globe aria-hidden="true" className="size-5" />
              Visit Website
            </a>
          )}
          <ShareButton name={restaurant.name} />
        </div>
      </div>
    </main>
  );
}
