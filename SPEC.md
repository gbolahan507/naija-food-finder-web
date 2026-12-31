# Naija Food Finder Web: spec (v1)

Status: approved 31 December 2026

## Goal
A public web version of the [Flutter app](https://github.com/gbolahan507/naija-food-finder-uk): find Nigerian and West African restaurants in the UK. Same design and data model, rebuilt with Next.js, TypeScript and Tailwind.

## In scope
| Screen | Route | Behaviour (from the Flutter app) |
|---|---|---|
| List | `/` | Cards, result count, search, filter panel, sort menu, empty state with "Clear Filters" |
| Detail | `/restaurants/[id]` | Image, rating, open/closed, cuisines, location, services, weekly hours, call / directions / website / share |
| Map | `/map` | Green (open), red (closed) and grey (hours unknown) pins, search and filters, count badge that fits all pins, recenter, zoom |

- **Search:** name, address, city or cuisine; case-insensitive substring.
- **Cuisine filter:** match any selected cuisine.
- **Price filter:** £, ££, £££, ££££; match any selected. Unknown prices are excluded while this filter is on.
- **Sort:** distance (default), rating, name, reviews.
- **Shared state:** search and filters carry over between list and map.
- **Distance:** from the user's location if they allow it, otherwise from central London, and the page says which.

## Out of scope
Sign-in, reviews, favourites, Discover, admin seeding, dark mode, satellite map, and the city, distance, rating, delivery and open-now filters.

## Differences from the Flutter app, and why
1. **Filters live in the URL** (`/?q=suya&price=££`). Results can be shared, and refresh and Back work.
2. **Open/closed is calculated** from opening hours in UK time, including closing after midnight. The app stores a fixed `isOpenNow` value that goes stale. No hours means no badge.
3. **Cuisine options come from the data.** The app's fixed list includes options no curated record uses.
4. **Leaflet + OpenStreetMap instead of Google Maps.** No key or billing, and it runs in CI.
5. **Desktop layout:** the same cards in a 2-3 column grid; the filter sheet becomes a dialog.
6. **Some colours are darker**, so small text meets the WCAG AA contrast level.
7. **Location is requested by a button**, not on page load.

## Data
- Typed seed file behind a `RestaurantRepository` interface, so Firestore can be added later without changing the UI.
- 16 records: the app's 7 detailed Luton / Hatfield / Stevenage entries, plus the 9 in `RESTAURANT_RESEARCH.md` with an address and coordinates. Those 9 use their postcode's location instead, because the file's coordinates were unverified and up to 0.8 miles out.
- **Excluded:** the 49-record import list. Many of its phone numbers are placeholders (`123456`, `234567`), so it should not be published as real.
- Unknown values stay empty and the UI hides them; nothing is made up to fill gaps.
- The site and README say the data is a demo snapshot that may be out of date.
- No Firestore in v1, so no keys are needed.

## Architecture
- Next.js App Router. Server Components load data; Client Components only where there is interaction (search, filters, sort, map, share).
- Detail pages are generated at build time with their own page titles.
- Search, filter, sort, distance and opening hours are pure functions in `src/lib`, tested without React.
- No state library: the URL holds shared state, `useState` holds unapplied filter choices.
- Leaflet loads only in the browser because it needs `window`.

## Quality
- **Unit (Vitest):** search, filters, sort, distance, opening hours, URL parsing, seed data checks.
- **End to end (Playwright):** search, filter, open a detail page, go back with filters kept, open the map. Runs at mobile and desktop sizes.
- **GitHub Actions:** lint, typecheck, unit tests, build, Playwright.
- **Accessibility:** labelled controls, keyboard-usable dialog, visible focus.

## Done when
- It builds and all checks pass in GitHub Actions.
- The layout works at 375px and 1280px.
- README covers the spec, architecture, and how AI was used and checked.
- The owner has approved creating the public repo and any deployment.
