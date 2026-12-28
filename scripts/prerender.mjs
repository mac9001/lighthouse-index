import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const SSR_OUT = path.join(ROOT, 'dist-ssr');
const SITE_URL = (process.env.SITE_URL || 'https://lighthouseindex.mainindex.fun').replace(/\/$/, '');
const GTM_ID = process.env.GTM_ID || '';
const GA_ID = process.env.GA_ID || '';
const ADSENSE_CLIENT = process.env.ADSENSE_CLIENT || '';

function headExtra() {
  const out = [];
  if (GTM_ID) {
    out.push(
      `<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');</script>`
    );
  }
  if (GA_ID) {
    out.push(`<script async src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"></script>`);
    out.push(
      `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');</script>`
    );
  }
  if (ADSENSE_CLIENT) {
    out.push(
      `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}" crossorigin="anonymous"></script>`
    );
  }
  return out.join('\n    ');
}

const BODY_EXTRA = GTM_ID
  ? `<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${GTM_ID}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>`
  : '';

const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'lighthouses.json'), 'utf8'));

await build({
  build: {
    ssr: 'src/entry-server.tsx',
    outDir: 'dist-ssr',
    emptyOutDir: true,
  },
  logLevel: 'silent',
});

const entryUrl = pathToFileURL(path.join(SSR_OUT, 'entry-server.js')).href;
const { render } = await import(entryUrl);
const template = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');

function escapeHtml(s) {
  return String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function fmtHeight(m) {
  const ft = Math.round(m * 3.28084);
  return `${m.toLocaleString('en-US', { maximumFractionDigits: 1 })} m (${ft.toLocaleString('en-US')} ft)`;
}

function fmtRange(nm) {
  if (nm <= 0) return 'unlit / historic museum tower';
  return `${nm.toLocaleString('en-US', { maximumFractionDigits: 1 })} NM (${(nm * 1.852).toFixed(1)} km)`;
}

function fmtYear(year) {
  return year < 0 ? `${Math.abs(year)} BCE` : `${year} CE`;
}

function writeRoute(routePath, title, description, extra = {}) {
  const appHtml = render(routePath);
  const canonical = `${SITE_URL}${routePath}`;
  let html = template.replace('<!--app-html-->', appHtml);
  const meta = [
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    `<meta property="og:url" content="${escapeHtml(canonical)}" />`,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
  ];
  if (extra.jsonLd) {
    meta.push(
      `<script type="application/ld+json">${JSON.stringify(extra.jsonLd).replaceAll('<', '\\u003c')}</script>`
    );
  }
  html = html.replace('<!--head-extra-->', [...meta, headExtra()].filter(Boolean).join('\n    '));
  html = html.replace('<!--body-extra-->', BODY_EXTRA);
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
    `<meta name="description" content="${escapeHtml(description)}" />\n    <link rel="canonical" href="${escapeHtml(canonical)}" />`
  );
  const rel = routePath === '/' ? 'index.html' : path.join(routePath.slice(1), 'index.html');
  const outPath = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, html, 'utf8');
}

const regionsMap = new Map(data.regions.map((r) => [r.id, r]));
const archMap = new Map(data.architectures.map((a) => [a.id, a]));
const lensMap = new Map(data.lens_classes.map((l) => [l.id, l]));
const erasMap = new Map(data.eras.map((e) => [e.id, e]));
const statusesMap = new Map(data.statuses.map((s) => [s.id, s]));

const LIST_ROUTES = [
  ['tallest-lighthouses', 'Tallest Lighthouses in the World — Top 10 Towers'],
  ['longest-range', 'Longest Luminous Range — Top 10 Lighthouses'],
  ['wave-swept-offshore', 'Wave-Swept Offshore Rock Towers — Top 10'],
  ['oldest-surviving', 'Oldest Surviving Beacons — Top 10 Lighthouses'],
  ['fresnel-icons', 'Hyperradiant & First-Order Fresnel Icons — Top 10'],
  ['us-east-outer-banks', 'US East Coast & Outer Banks — Top 10 Lighthouses'],
  ['great-lakes-pacific', 'Great Lakes & Pacific Coast — Top 10 Lighthouses'],
  ['historic-unesco', 'Historic & UNESCO Lighthouses — Top 10'],
];

const routes = [
  {
    path: '/',
    title: 'Lighthouses Index — World Beacon Atlas, Flash Patterns & Horizon Range',
    description: `Explore ${data.counts.lighthouses} iconic coastal, wave-swept rock, and Great Lakes lighthouses across ${data.counts.countries} countries with live IALA flash patterns, Fresnel lens taxonomy, Natural Earth maps, and a horizon-range calculator.`,
  },
  {
    path: '/lighthouses/',
    title: 'All Lighthouses Directory — Lighthouses Index',
    description: `Filter and sort all ${data.counts.lighthouses} coastal, rock, and Great Lakes lighthouses by region, architecture, Fresnel lens class, era, operational status, tower height, focal plane, and luminous range.`,
  },
  {
    path: '/compare/',
    title: 'Compare Lighthouses — Synchronized Flash Patterns & Silhouettes',
    description: 'Synchronize live IALA flash patterns from zero seconds and compare true-scale tower heights, focal planes, lens classes, and luminous ranges for any two lighthouses.',
  },
  {
    path: '/lists/',
    title: 'Top 10 Lighthouse Lists — Lighthouses Index',
    description: 'Eight curated Top 10 collections spanning tallest towers, longest luminous ranges, wave-swept rock beacons, oldest surviving towers, Fresnel optics, and regional icons.',
  },
  {
    path: '/about/',
    title: 'About Lighthouses Index — Methodology & Sources',
    description: 'How Lighthouses Index compiles its normalized 100-beacon database, IALA flash-pattern simulator, and geographic horizon-range calculator.',
  },
  {
    path: '/contact/',
    title: 'Contact Lighthouses Index',
    description: 'Submit IALA light characteristic updates, optical conversions, measurement corrections, or lighthouse nominations.',
  },
  {
    path: '/privacy/',
    title: 'Privacy Policy — Lighthouses Index',
    description: 'Privacy Policy for Lighthouses Index.',
  },
  {
    path: '/terms/',
    title: 'Terms of Use — Lighthouses Index',
    description: 'Terms of Use and non-navigational notice for Lighthouses Index.',
  },
];

for (const [id, title] of LIST_ROUTES) {
  routes.push({
    path: `/lists/${id}/`,
    title: `${title} | Lighthouses Index`,
    description: `Explore the ${title} ranking derived from Lighthouses Index’s normalized SQLite atlas of ${data.counts.lighthouses} iconic beacons.`,
  });
}

for (const r of data.regions) {
  routes.push({
    path: `/regions/${r.id}/`,
    title: `${r.name} Lighthouses — Lighthouses Index`,
    description: r.description,
  });
}

for (const a of data.architectures) {
  routes.push({
    path: `/architectures/${a.id}/`,
    title: `${a.name} Lighthouses — Lighthouses Index`,
    description: a.description,
  });
}

for (const lc of data.lens_classes) {
  routes.push({
    path: `/lenses/${lc.id}/`,
    title: `${lc.name} Lighthouses — Lighthouses Index`,
    description: lc.description,
  });
}

for (const e of data.eras) {
  routes.push({
    path: `/eras/${e.id}/`,
    title: `${e.name} Lighthouses — Lighthouses Index`,
    description: e.description,
  });
}

for (const st of data.statuses) {
  routes.push({
    path: `/statuses/${st.id}/`,
    title: `${st.name} Lighthouses — Lighthouses Index`,
    description: st.description,
  });
}

for (const co of data.countries) {
  routes.push({
    path: `/countries/${co.id}/`,
    title: `${co.name} Lighthouses — Lighthouses Index`,
    description: `Profiled coastal, offshore rock, and Great Lakes lighthouses in ${co.name} with coordinates, IALA flash characteristics, Fresnel lens classes, and maritime history.`,
  });
}

for (const l of data.lighthouses) {
  const region = regionsMap.get(l.region_id);
  const arch = archMap.get(l.architecture_id);
  const lens = lensMap.get(l.lens_class_id);
  const era = erasMap.get(l.era_id);
  const status = statusesMap.get(l.status_id);
  const horizon15 = Number((2.08 * (Math.sqrt(l.focal_height_m) + Math.sqrt(15))).toFixed(1));

  const faqEntities = [
    {
      '@type': 'Question',
      name: `Where is ${l.name} located and when was it built?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `${l.name} stands at ${l.locality} in ${l.country_name} (${region?.name ?? l.region_name}), at ${l.lat.toFixed(3)}°, ${l.lon.toFixed(3)}°. Construction dates to ${l.built_display} (${fmtYear(l.built_year)}) in the ${era?.name ?? l.era_id} era${l.automated_year ? `, automated or retired in ${l.automated_year}` : ''}.`,
      },
    },
    {
      '@type': 'Question',
      name: `What is ${l.name}’s light characteristic and range?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `${l.name} carries the IALA light characteristic ${l.light_characteristic} with a nominal range of ${fmtRange(l.range_nm)}.`,
      },
    },
    {
      '@type': 'Question',
      name: `How tall is ${l.name} and how far is its geographic horizon?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `The tower rises ${fmtHeight(l.tower_height_m)} (#${l.tower_height_rank} globally), with a focal plane of ${fmtHeight(l.focal_height_m)} (#${l.focal_height_rank}). Viewed from a 15 m ship bridge, Earth’s curvature sets the geographic horizon near ${horizon15} nautical miles.`,
      },
    },
    {
      '@type': 'Question',
      name: `What architectural type and optic define ${l.name}?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `${l.name} is classified as a ${arch?.name ?? l.architecture_id} fitted with a ${lens?.name ?? l.lens_class_id} optic, currently carrying status ${status?.name ?? l.status_id}. ${l.architecture_note}`,
      },
    },
    {
      '@type': 'Question',
      name: `What maritime history shaped ${l.name}?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: l.history_note,
      },
    },
    {
      '@type': 'Question',
      name: `Is ${l.name} a UNESCO World Heritage Site?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: l.unesco
          ? `Yes. ${l.name} holds UNESCO World Heritage recognition.`
          : `No. ${l.name} is not currently listed as an individual UNESCO World Heritage Site.`,
      },
    },
  ];

  const breadcrumbItems = [
    { '@type': 'ListItem', position: 1, name: 'Lighthouses Index', item: `${SITE_URL}/` },
    { '@type': 'ListItem', position: 2, name: region?.name ?? l.region_name, item: `${SITE_URL}/regions/${l.region_id}/` },
    { '@type': 'ListItem', position: 3, name: l.country_name, item: `${SITE_URL}/countries/${l.country_id}/` },
    { '@type': 'ListItem', position: 4, name: l.name, item: `${SITE_URL}/lighthouses/${l.id}/` },
  ];

  routes.push({
    path: `/lighthouses/${l.id}/`,
    title: `${l.name} — Flash Pattern, Range, Map & Specs | Lighthouses Index`,
    description: `${l.name} (${l.country_name}): ${l.light_characteristic}, ${fmtHeight(l.tower_height_m)} tower, ${fmtRange(l.range_nm)}. ${l.summary}`.slice(0, 160),
    extra: {
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'LandmarksOrHistoricalBuildings',
            name: l.name,
            description: l.summary,
            url: `${SITE_URL}/lighthouses/${l.id}/`,
            geo: {
              '@type': 'GeoCoordinates',
              latitude: l.lat,
              longitude: l.lon,
            },
            sameAs: l.wikipedia_slug ? [`https://en.wikipedia.org/wiki/${encodeURIComponent(l.wikipedia_slug)}`] : undefined,
          },
          {
            '@type': 'FAQPage',
            mainEntity: faqEntities,
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: breadcrumbItems,
          },
        ],
      },
    },
  });
}

for (const r of routes) {
  writeRoute(r.path, r.title, r.description, r.extra);
}

fs.copyFileSync(path.join(DIST, 'index.html'), path.join(DIST, '404.html'));
fs.writeFileSync(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`, 'utf8');
const sitemapUrls = routes
  .map((r) => `  <url><loc>${escapeHtml(`${SITE_URL}${r.path}`)}</loc></url>`)
  .join('\n');
fs.writeFileSync(
  path.join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls}\n</urlset>\n`,
  'utf8'
);

fs.rmSync(SSR_OUT, { recursive: true, force: true });
console.log(`Prerendered ${routes.length} routes + sitemap.xml + robots.txt + 404.html.`);
