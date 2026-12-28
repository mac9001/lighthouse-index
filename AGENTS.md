# AGENTS.md: Lighthouses Index

Rules for any agent (Claude, Gemini, other). Shared project knowledge, pipelines and tool gotchas live in **https://github.com/mac9001/agent-code** (start with its `AGENTS.md`, then `docs/sites/`). This file holds only what is specific to this repo.

## Working rules
- One open PR per repo: add to it instead of opening new ones, push rarely (every push triggers a build). Tell Maciej when the batch is ready; do not merge unless he says so.
- No secrets in git. Ask before spending credits, posting socially, or changing domains/DNS.
- Future AI/media assets: **dark backgrounds** (coastal night slate `#0c0f16`), **no baked-in words** (English names only), and inspect generated images by eye before publishing.

## This repo
Normalized global atlas of 100 iconic coastal, offshore rock, and Great Lakes lighthouses. Vite + React 19 + TypeScript + `d3-geo`/`topojson-client`/`world-atlas`, deployed as static assets on Cloudflare Workers (`wrangler.jsonc`, `previews: {}`).
- Package & Worker name: `lighthouse-index`
- Hub id: `lighthouses`
- Default `SITE_URL`: `https://lighthouseindex.mainindex.fun`
- Target R2 bucket: `lighthouse-index-media` (CDN: `https://lighthouse.mainindex.fun`, read via `VITE_MEDIA_URL` in `src/lib/media.ts`; returns `null` when unset so zero broken `<img>`/`<video>` tags render)

## Commands
`npm run db`, `dev`, `typecheck`, `lint`, `test`, `build`. Per-route OG/Twitter tags, canonicals, `sitemap.xml`, `robots.txt`, `404.html`, and JSON-LD `@graph` (`LandmarksOrHistoricalBuildings`, `FAQPage`, depth-4 `BreadcrumbList`) are generated in `scripts/prerender.mjs`.

## Dataset & Schema
Normalized CSV seeds live under `db/seed/`:
- `regions.csv` (7)
- `architectures.csv` (6)
- `lens_classes.csv` (7)
- `eras.csv` (5)
- `statuses.csv` (4)
- `countries.csv` (all used, zero unused lookups)
- `lighthouses.csv` (100 ranked beacons with IALA light characteristics, period, color, focal/tower heights, luminous range, coordinates, built/automated years, UNESCO flag, Wikipedia slug, and historical/architectural notes)
- `lighthouse_crosslinks.csv` (optional links to Landmark, Castle, and Shipwreck indexes)

`scripts/build-db.mjs` enforces foreign keys and `CHECK` constraints via Node 22 `node:sqlite` and outputs `db/lighthouses.sqlite` plus `src/data/lighthouses.json`.

## Env
Build-time env: `SITE_URL`, `GTM_ID`, `GA_ID`, `ADSENSE_CLIENT`, `VITE_CONTACT_EMAIL`, `VITE_MEDIA_URL`, `VITE_LANDMARK_SITE_URL`, `VITE_CASTLE_SITE_URL`, `VITE_WRECK_SITE_URL`. About, Contact, Privacy, and Terms pages are included for AdSense readiness.
