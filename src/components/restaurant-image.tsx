"use client";

import { Utensils } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

interface RestaurantImageProps {
  src: string | null;
  sizes: string;
  /** Set for the main image of a page, so it is not lazy-loaded. */
  isMain?: boolean;
}

/** Fills its parent. Shows an icon if there is no photo or it fails to load. */
export function RestaurantImage({ src, sizes, isMain = false }: RestaurantImageProps) {
  const [hasFailed, setHasFailed] = useState(false);

  if (!src || hasFailed) {
    return (
      <div className="flex size-full items-center justify-center bg-brand/10">
        <Utensils aria-hidden="true" className="size-12 text-brand/50" />
      </div>
    );
  }

  return (
    <Image
      src={src}
      // Stock photos add nothing for screen readers, so they are marked decorative.
      alt=""
      fill
      sizes={sizes}
      loading={isMain ? "eager" : "lazy"}
      onError={() => setHasFailed(true)}
      className="object-cover"
    />
  );
}
