"use client";

import { House, Map } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useFilters } from "@/hooks/use-filters";
import { toQueryString } from "@/lib/filters";

const LINKS = [
  { href: "/", label: "Home", Icon: House },
  { href: "/map", label: "Map", Icon: Map },
];

function NavLinks({ pathname, queryString }: { pathname: string | null; queryString: string }) {
  return (
    // A bottom bar on phones, like the Flutter app; part of the header on wider screens.
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-20 flex h-16 border-t border-line bg-white text-muted md:static md:h-full md:border-0 md:bg-transparent md:text-white"
    >
      {LINKS.map(({ href, label, Icon }) => {
        const isCurrent = pathname === href;
        return (
          <Link
            key={href}
            href={`${href}${queryString}`}
            aria-current={isCurrent ? "page" : undefined}
            className={`flex flex-1 flex-col items-center justify-center gap-1 text-xs md:flex-row md:gap-2 md:border-b-4 md:px-4 md:pt-1 md:text-base ${
              isCurrent ? "font-semibold text-brand md:border-gold md:text-white" : "md:border-transparent"
            }`}
          >
            <Icon aria-hidden="true" className="size-6 md:size-5" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

/** Carries the current filters across, so list and map always show the same results. */
export function MainNav() {
  const { filters } = useFilters();
  return <NavLinks pathname={usePathname()} queryString={toQueryString(filters)} />;
}

export function MainNavFallback() {
  return <NavLinks pathname={null} queryString="" />;
}
