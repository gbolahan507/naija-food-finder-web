"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { Focus, LocateFixed, Minus, Plus } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";
import { useNow } from "@/hooks/use-now";
import { requestLocation, useOrigin } from "@/hooks/use-origin";
import { CENTRAL_LONDON } from "@/lib/distance";
import { getOpenStatus } from "@/lib/opening-hours";
import type { RestaurantWithDistance } from "@/lib/types";

function pin(color: string) {
  return L.divIcon({
    className: "",
    html: `<svg viewBox="0 0 24 32" width="30" height="40" aria-hidden="true"><path fill="${color}" stroke="#fff" stroke-width="1.5" d="M12 1C5.9 1 1 5.9 1 12c0 8 11 19 11 19s11-11 11-19C23 5.9 18.1 1 12 1z"/><circle cx="12" cy="12" r="4" fill="#fff"/></svg>`,
    iconSize: [30, 40],
    iconAnchor: [15, 40],
    popupAnchor: [0, -36],
  });
}

const PINS = {
  open: pin("var(--color-open)"),
  closed: pin("var(--color-closed)"),
  unknown: pin("var(--color-muted)"),
};

interface RestaurantMapProps {
  restaurants: RestaurantWithDistance[];
  queryString: string;
}

export default function RestaurantMap({ restaurants, queryString }: RestaurantMapProps) {
  const [map, setMap] = useState<L.Map | null>(null);
  const now = useNow();
  const origin = useOrigin();

  const fitAll = useCallback(() => {
    if (!map || restaurants.length === 0) return;
    map.fitBounds(
      L.latLngBounds(restaurants.map((r) => [r.latitude, r.longitude])),
      // Extra room at the top for the search bar.
      { paddingTopLeft: [40, 140], paddingBottomRight: [70, 40], maxZoom: 15 },
    );
  }, [map, restaurants]);

  // Refit only when different restaurants are shown, not when distances change.
  const shownIds = restaurants.map((r) => r.id).sort().join();
  const fittedIds = useRef<string>(undefined);
  useEffect(() => {
    if (!map || fittedIds.current === shownIds) return;
    fittedIds.current = shownIds;
    fitAll();
  }, [map, shownIds, fitAll]);

  // Move to the visitor once their location arrives.
  const { latitude, longitude } = origin.coordinates;
  const isLocated = origin.status === "located";
  const centreOnVisitor = useCallback(() => {
    map?.setView([latitude, longitude], 13);
  }, [map, latitude, longitude]);
  const wasLocated = useRef(isLocated);
  useEffect(() => {
    if (isLocated && !wasLocated.current) centreOnVisitor();
    wasLocated.current = isLocated;
  }, [isLocated, centreOnVisitor]);

  const countLabel = `${restaurants.length} ${restaurants.length === 1 ? "restaurant" : "restaurants"}`;

  return (
    <>
      <MapContainer
        ref={setMap}
        center={[CENTRAL_LONDON.latitude, CENTRAL_LONDON.longitude]}
        zoom={10}
        minZoom={5}
        zoomControl={false}
        className="absolute! inset-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
        />
        {restaurants.map((restaurant) => {
          const status = now && getOpenStatus(restaurant.openingHours, now);
          return (
            <Marker
              key={restaurant.id}
              position={[restaurant.latitude, restaurant.longitude]}
              icon={status ? (status.isOpen ? PINS.open : PINS.closed) : PINS.unknown}
              title={restaurant.name}
              alt={restaurant.name}
            >
              <Popup>
                <Link
                  href={`/restaurants/${restaurant.id}${queryString}`}
                  className="text-base font-semibold"
                >
                  {restaurant.name}
                </Link>
                <br />
                {[
                  restaurant.rating !== null && `${restaurant.rating.toFixed(1)} ⭐`,
                  `${restaurant.distance.toFixed(1)}mi`,
                  status && (status.isOpen ? "Open" : "Closed"),
                ]
                  .filter(Boolean)
                  .join(" • ")}
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      <button
        type="button"
        onClick={fitAll}
        title="Show all on the map"
        className="absolute left-1/2 top-20 z-[1000] flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-brand px-3 py-2 text-xs font-semibold text-white shadow"
      >
        {countLabel}
        <Focus aria-hidden="true" className="size-4" />
      </button>
      {/* Announces new results; a status inside the button would hide the button's name. */}
      <p role="status" className="sr-only">
        {countLabel} on the map
      </p>

      <div className="absolute bottom-8 right-4 z-[1000] flex flex-col gap-2">
        <MapButton
          label="Go to my location"
          onClick={isLocated ? centreOnVisitor : requestLocation}
          Icon={LocateFixed}
        />
        <MapButton label="Zoom in" onClick={() => map?.zoomIn()} Icon={Plus} />
        <MapButton label="Zoom out" onClick={() => map?.zoomOut()} Icon={Minus} />
      </div>
      {origin.status === "failed" && (
        <p
          role="status"
          className="absolute bottom-8 left-4 z-[1000] rounded-lg bg-white px-3 py-2 text-sm shadow"
        >
          Location unavailable
        </p>
      )}
    </>
  );
}

interface MapButtonProps {
  label: string;
  onClick: () => void;
  Icon: typeof Plus;
}

function MapButton({ label, onClick, Icon }: MapButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="flex size-11 items-center justify-center rounded-xl bg-white text-brand shadow-md"
    >
      <Icon aria-hidden="true" className="size-5" />
    </button>
  );
}
