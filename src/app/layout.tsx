import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { MainNav, MainNavFallback } from "@/components/main-nav";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Naija Food Finder UK",
    template: "%s | Naija Food Finder UK",
  },
  description: "Find Nigerian and West African restaurants across the UK.",
};

export const viewport: Viewport = { themeColor: "#008751" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-GB">
      <body className="flex min-h-dvh flex-col pb-16 antialiased md:pb-0">
        <header className="sticky top-0 z-20 bg-brand text-white">
          <div className="mx-auto flex h-14 max-w-6xl items-center justify-center px-4 md:justify-between">
            <p className="text-xl font-semibold">
              Naija Food Finder <span aria-hidden="true">🇳🇬🇬🇧</span>
            </p>
            {/* The nav reads the URL's filters, which only exist in the browser. */}
            <Suspense fallback={<MainNavFallback />}>
              <MainNav />
            </Suspense>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
