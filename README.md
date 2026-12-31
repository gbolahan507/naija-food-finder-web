# Naija Food Finder Web

Find Nigerian and West African restaurants in the UK. A web version of my Flutter app, [naija-food-finder-uk](https://github.com/gbolahan507/naija-food-finder-uk), built with Next.js, TypeScript and Tailwind CSS.

![Restaurant list on desktop](docs/desktop-list.png)

<p>
  <img src="docs/mobile-detail.png" alt="Restaurant page on a phone" width="260">
  <img src="docs/mobile-map.png" alt="Map on a phone" width="260">
</p>

## Features
- Search by name, address, city or cuisine
- Filter by cuisine and price; sort by distance, rating, name or reviews
- Restaurant pages with opening hours, call, directions, website and share
- Map using the same search and filters as the list
- Shareable links: filters live in the URL
- Mobile and desktop layouts, usable by keyboard

**The data is a demo snapshot of 16 restaurants and may be out of date.** Details the source did not have are left out. Food photos are stock images.

## Run it
Needs Node.js 22. No API keys.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

| Command | What it does |
|---|---|
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript |
| `npm test` | Unit tests (Vitest) |
| `npm run build` | Production build |
| `npm run test:e2e` | Browser tests (Playwright). Build first, and run `npx playwright install chromium` once |

GitHub Actions runs all of these on every pull request and push to `main`.

## Spec
[SPEC.md](SPEC.md) was written and approved before any code. It covers scope, what was left out, and each difference from the Flutter app.

## Architecture
```
src/
  app/          Routes: list, map, restaurant page
  components/   UI
  hooks/        URL filters, location, current time
  lib/          Pure logic: search, filter, sort, distance, opening hours
  data/         Seed data behind a RestaurantRepository interface
e2e/            Playwright tests
```

Pages are Server Components that load restaurants and are built as static HTML. They pass the data to Client Components, which handle anything interactive.

| Decision | Why | Trade-off |
|---|---|---|
| Filters live in the URL | Refresh, Back and sharing work, and list and map stay in step | URL values must be validated |
| Filter in the browser | Instant with 16 records, and pages stay static | Thousands of records would need server-side search |
| Logic in pure functions | Tested without a browser or React | A little more passing of data |
| Open/closed worked out in the browser | Pages are built once, so a stored value would go stale | The badge appears just after the page loads |
| Repository interface | Firestore can replace the seed file without changing pages | One extra layer for now |
| Leaflet and OpenStreetMap | No key or billing | No satellite view; a busy site would need its own tile provider |
| No state library | The URL and `useState` are enough | Would need a rethink if accounts or favourites are added |

If you know Flutter: the URL plus `useFilters` does the job of the Riverpod filter provider, `useMemo` works like a derived provider, and the repository pattern is the same.

## How AI was used and checked
An AI coding assistant read the Flutter app, drafted the spec, and wrote the code and tests. I set the scope and approved the spec before the build.

The output was checked by linting, type checks, unit tests, browser tests at phone and desktop sizes, and screenshots. Problems found and fixed:

- **Invented data:** the Flutter repo's 49-record import list had placeholder phone numbers such as `123456`. It was left out, and a test now rejects numbers like that.
- **Wrong locations:** nine researched coordinates were compared with their postcodes. Some were up to 0.8 miles out, so postcode locations are used.
- **Clear Filters** left the old text in the search box. A browser test caught it.
- **Long restaurant names** made the page wider than a phone screen. A browser test now checks for this.
- **Photo loading** timed out because full-size originals were requested.

## Not included yet
Sign-in, reviews, favourites and live Firestore data.

## Licence
[MIT](LICENSE)
