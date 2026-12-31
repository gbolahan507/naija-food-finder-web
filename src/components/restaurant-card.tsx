import { MapPin, Star } from "lucide-react";
import Link from "next/link";
import { OpenBadge } from "@/components/open-badge";
import { RestaurantImage } from "@/components/restaurant-image";
import type { RestaurantWithDistance } from "@/lib/types";

interface RestaurantCardProps {
  restaurant: RestaurantWithDistance;
  queryString: string;
}

export function RestaurantCard({ restaurant, queryString }: RestaurantCardProps) {
  return (
    <article className="relative flex h-full flex-col overflow-hidden rounded-xl bg-white shadow-md has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand">
      <div className="relative h-[150px]">
        <RestaurantImage
          src={restaurant.imageUrl}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        />
        <div className="absolute right-2 top-2">
          <OpenBadge hours={restaurant.openingHours} />
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="min-w-0 flex-1 truncate text-lg font-bold">
              {/* The ::after covers the card, so all of it is clickable but it reads as one link. */}
              <Link
                href={`/restaurants/${restaurant.id}${queryString}`}
                className="outline-none after:absolute after:inset-0"
              >
                {restaurant.name}
              </Link>
            </h2>
            {restaurant.rating !== null && (
              <span className="flex items-center gap-1 font-semibold">
                <Star aria-hidden="true" className="size-[18px] fill-star text-star" />
                <span className="sr-only">Rated</span>
                {restaurant.rating.toFixed(1)}
              </span>
            )}
          </div>
          <p className="text-sm text-muted">
            {restaurant.cuisineTypes.join(" • ")}
            {restaurant.priceRange && ` • ${restaurant.priceRange}`}
          </p>
        </div>

        <p className="flex items-center gap-1 text-[13px]">
          <MapPin aria-hidden="true" className="size-4 shrink-0 text-brand" />
          <span className="min-w-0 flex-1 truncate">
            {restaurant.address}, {restaurant.city}
          </span>
          <span className="font-semibold text-brand">{restaurant.distance.toFixed(1)}mi</span>
        </p>

        <div className="mt-auto flex min-h-6 items-center gap-1.5 text-[11px] font-semibold">
          {restaurant.hasDelivery && (
            <span className="rounded border border-open bg-open/10 px-2 py-0.5 text-open">
              Delivery
            </span>
          )}
          {restaurant.hasTakeaway && (
            <span className="rounded border border-takeaway bg-takeaway/10 px-2 py-0.5 text-takeaway">
              Takeaway
            </span>
          )}
          {restaurant.reviewCount !== null && (
            <span className="ml-auto text-xs font-normal text-muted">
              {restaurant.reviewCount} reviews
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
