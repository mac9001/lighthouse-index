# Lighthouses Index

An open, normalized reference atlas of 100 iconic coastal, offshore rock, and Great Lakes lighthouses worldwide. Built with Vite, React 19, TypeScript, Node 22 `node:sqlite`, and Natural Earth `d3-geo` maps—featuring live IALA flash-pattern beacon indicators, an interactive geographic horizon-range calculator, Fresnel lens taxonomy, eight curated Top 10 lists, side-by-side comparison, and cross-links across the [mainindex.fun](https://mainindex.fun) network.

## Commands
- `npm run db` — rebuild `db/lighthouses.sqlite` and `src/data/lighthouses.json` from `db/seed/*.csv`
- `npm run dev` — start Vite dev server
- `npm run typecheck` — run TypeScript type checks
- `npm run lint` — run `oxlint` across `src` and `scripts`
- `npm test` — run Vitest dataset and flash-pattern parser tests
- `npm run build` — build client bundle + SSR prerender all routes, `sitemap.xml`, `robots.txt`, and `404.html`

## Env vars (optional, build-time)
`SITE_URL`, `GTM_ID`, `GA_ID`, `ADSENSE_CLIENT`, `VITE_CONTACT_EMAIL`, `VITE_MEDIA_URL`, `VITE_LANDMARK_SITE_URL`, `VITE_CASTLE_SITE_URL`, `VITE_WRECK_SITE_URL`.

## Target Media Storage
- Cloudflare R2 bucket: `lighthouse-index-media`
- Proposed CDN: `https://lighthouse.mainindex.fun` (configured via `VITE_MEDIA_URL`; when unset, pages render cleanly with vector beacon silhouettes and zero broken media elements).

## License
MIT © Maciej (mac9001).
