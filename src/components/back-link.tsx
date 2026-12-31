"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useFilters } from "@/hooks/use-filters";
import { toQueryString } from "@/lib/filters";

function BackLinkTo({ href }: { href: string }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold shadow"
    >
      <ArrowLeft aria-hidden="true" className="size-4" />
      Back to restaurants
    </Link>
  );
}

/** Returns to the list with the filters that were in use. */
export function BackLink() {
  const { filters } = useFilters();
  return <BackLinkTo href={`/${toQueryString(filters)}`} />;
}

export function BackLinkFallback() {
  return <BackLinkTo href="/" />;
}
