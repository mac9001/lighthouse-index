import rawData from './lighthouses.json';
import type {
  Architecture,
  Country,
  CrosslinkSite,
  Era,
  LensClass,
  Lighthouse,
  LighthousesDataset,
  ListDef,
  Region,
  Status,
} from '../types';

export const dataset = rawData as LighthousesDataset;

export const regionsMap = new Map<string, Region>(dataset.regions.map((r) => [r.id, r]));
export const architecturesMap = new Map<string, Architecture>(dataset.architectures.map((a) => [a.id, a]));
export const lensClassesMap = new Map<string, LensClass>(dataset.lens_classes.map((l) => [l.id, l]));
export const erasMap = new Map<string, Era>(dataset.eras.map((e) => [e.id, e]));
export const statusesMap = new Map<string, Status>(dataset.statuses.map((s) => [s.id, s]));
export const countriesMap = new Map<string, Country>(dataset.countries.map((c) => [c.id, c]));
export const lighthousesMap = new Map<string, Lighthouse>(dataset.lighthouses.map((l) => [l.id, l]));

export const LANDMARK_SITE_URL = (
  import.meta.env.VITE_LANDMARK_SITE_URL ?? 'https://landmarkindex.mainindex.fun'
).replace(/\/$/, '');

export const CASTLE_SITE_URL = (
  import.meta.env.VITE_CASTLE_SITE_URL ?? 'https://castleindex.mainindex.fun'
).replace(/\/$/, '');

export const WRECK_SITE_URL = (
  import.meta.env.VITE_WRECK_SITE_URL ?? 'https://wreckindex.mainindex.fun'
).replace(/\/$/, '');

export function getCrosslinkUrl(site: CrosslinkSite, slug: string): string {
  if (site === 'landmark') return `${LANDMARK_SITE_URL}/landmarks/${slug}/`;
  if (site === 'castle') return `${CASTLE_SITE_URL}/castles/${slug}/`;
  return `${WRECK_SITE_URL}/wrecks/${slug}/`;
}

export function getCrosslinkSiteLabel(site: CrosslinkSite): string {
  if (site === 'landmark') return 'Landmark Index';
  if (site === 'castle') return 'Castle Index';
  return 'Shipwreck Index';
}

/**
 * Geographic visibility distance formula with standard maritime refraction (k ≈ 1.08):
 * D_nm = 2.08 * (sqrt(h_focal_m) + sqrt(h_observer_m))
 */
export function calculateHorizonRange(focalHeightM: number, observerHeightM: number): {
  lightHorizonNm: number;
  observerHorizonNm: number;
  totalNm: number;
  totalKm: number;
  totalMi: number;
} {
  const safeFocal = Math.max(0, focalHeightM);
  const safeObserver = Math.max(0, observerHeightM);
  const lightHorizonNm = 2.08 * Math.sqrt(safeFocal);
  const observerHorizonNm = 2.08 * Math.sqrt(safeObserver);
  const totalNm = lightHorizonNm + observerHorizonNm;
  return {
    lightHorizonNm: Number(lightHorizonNm.toFixed(1)),
    observerHorizonNm: Number(observerHorizonNm.toFixed(1)),
    totalNm: Number(totalNm.toFixed(1)),
    totalKm: Number((totalNm * 1.852).toFixed(1)),
    totalMi: Number((totalNm * 1.15078).toFixed(1)),
  };
}

export function formatHeight(meters: number): string {
  const feet = Math.round(meters * 3.28084);
  return `${meters.toLocaleString('en-US', { maximumFractionDigits: 1 })} m (${feet.toLocaleString('en-US')} ft)`;
}

export function formatHeightShort(meters: number): string {
  return `${meters.toLocaleString('en-US', { maximumFractionDigits: 1 })} m`;
}

export function formatRange(nm: number): string {
  if (nm <= 0) return 'Unlit / Museum';
  const km = (nm * 1.852).toFixed(1);
  return `${nm.toLocaleString('en-US', { maximumFractionDigits: 1 })} NM (${km} km)`;
}

export function formatRangeShort(nm: number): string {
  if (nm <= 0) return 'Unlit';
  return `${nm.toLocaleString('en-US', { maximumFractionDigits: 1 })} NM`;
}

export function formatBuiltYear(year: number): string {
  if (year < 0) return `${Math.abs(year)} BCE`;
  return `${year} CE`;
}

export function formatCoords(lat: number, lon: number): string {
  const ns = lat >= 0 ? 'N' : 'S';
  const ew = lon >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(3)}° ${ns}, ${Math.abs(lon).toFixed(3)}° ${ew}`;
}

export function getLighthouseStandings(lh: Lighthouse) {
  const byRegion = dataset.lighthouses
    .filter((l) => l.region_id === lh.region_id)
    .sort((a, b) => b.tower_height_m - a.tower_height_m || a.rank - b.rank);
  const byArch = dataset.lighthouses
    .filter((l) => l.architecture_id === lh.architecture_id)
    .sort((a, b) => b.tower_height_m - a.tower_height_m || a.rank - b.rank);
  const byCountry = dataset.lighthouses
    .filter((l) => l.country_id === lh.country_id)
    .sort((a, b) => a.rank - b.rank);

  return {
    towerHeightRank: lh.tower_height_rank,
    focalHeightRank: lh.focal_height_rank,
    rangeRank: lh.range_rank,
    ageRank: lh.age_rank,
    regionRank: byRegion.findIndex((l) => l.id === lh.id) + 1,
    regionTotal: byRegion.length,
    archRank: byArch.findIndex((l) => l.id === lh.id) + 1,
    archTotal: byArch.length,
    countryCount: byCountry.length,
  };
}

export function getGlobalAverages() {
  const total = dataset.lighthouses.length;
  const activeWithRange = dataset.lighthouses.filter((l) => l.range_nm > 0);
  return {
    towerHeight: Math.round(dataset.lighthouses.reduce((acc, l) => acc + l.tower_height_m, 0) / total),
    focalHeight: Math.round(dataset.lighthouses.reduce((acc, l) => acc + l.focal_height_m, 0) / total),
    rangeNm: Number((activeWithRange.reduce((acc, l) => acc + l.range_nm, 0) / Math.max(1, activeWithRange.length)).toFixed(1)),
    activeCount: dataset.lighthouses.filter((l) => l.status_id === 'active-automated' || l.status_id === 'active-heritage').length,
    fresnelCount: dataset.lighthouses.filter((l) => l.lens_class_id.includes('fresnel')).length,
  };
}

const OFFSHORE_BONUS_IDS = new Set(['roter-sand-lighthouse', 'horsburgh-lighthouse', 'tourlitis-lighthouse']);

const HISTORIC_UNESCO_EXTRA_IDS = new Set([
  'lighthouse-of-alexandria',
  'lanterna-di-genova',
  'hook-lighthouse',
  'phare-de-creach',
]);

export const LIST_DEFS: ListDef[] = [
  {
    id: 'tallest-lighthouses',
    title: 'Tallest Lighthouses in the World',
    shortTitle: 'Tallest Towers',
    eyebrow: 'Top 10 Structural Height',
    description:
      'The ten tallest light towers in the atlas ranked by vertical structure height from base to lantern crown—spanning modern concrete harbor spires, historic masonry giants, and iron skeleton landmarks.',
    metricLabel: 'Tower Height',
    getMetric: (l) => formatHeightShort(l.tower_height_m),
    filterSort: (list) =>
      [...list].sort((a, b) => b.tower_height_m - a.tower_height_m || a.rank - b.rank).slice(0, 10),
  },
  {
    id: 'longest-range',
    title: 'Longest Luminous Range',
    shortTitle: 'Longest Range',
    eyebrow: 'Top 10 Optical Reach',
    description:
      'Coastal landfall beacons boasting the farthest documented nominal luminous range in nautical miles, led by South Africa’s megacandela Cape Point optic and Europe’s hyperradiant Atlantic lanterns.',
    metricLabel: 'Range',
    getMetric: (l) => formatRangeShort(l.range_nm),
    filterSort: (list) =>
      [...list].sort((a, b) => b.range_nm - a.range_nm || b.focal_height_m - a.focal_height_m || a.rank - b.rank).slice(0, 10),
  },
  {
    id: 'wave-swept-offshore',
    title: 'Wave-Swept Offshore Rock Towers',
    shortTitle: 'Offshore Rock Towers',
    eyebrow: 'Top 10 Sea-Lashed Icons',
    description:
      'Heroic dovetailed granite, caisson, and sea-stack beacons planted directly into tidal reefs and open ocean swells—where builders could land only at brief low-water calms.',
    metricLabel: 'Tower / Range',
    getMetric: (l) => `${formatHeightShort(l.tower_height_m)} · ${formatRangeShort(l.range_nm)}`,
    filterSort: (list) =>
      list
        .filter((l) => l.architecture_id === 'wave-swept-rock' || OFFSHORE_BONUS_IDS.has(l.id))
        .sort((a, b) => b.tower_height_m - a.tower_height_m || a.rank - b.rank)
        .slice(0, 10),
  },
  {
    id: 'oldest-surviving',
    title: 'Oldest Surviving Beacons',
    shortTitle: 'Oldest Surviving',
    eyebrow: 'Top 10 Enduring Foundations',
    description:
      'The oldest standing lighthouse towers in the atlas excluding destroyed ancient wonders—led by Roman A Coruña, Ireland’s medieval Hook Tower, Genoa’s Lanterna, and Estonia’s Hanseatic Kõpu.',
    metricLabel: 'Built',
    getMetric: (l) => formatBuiltYear(l.built_year),
    filterSort: (list) =>
      list
        .filter((l) => l.status_id !== 'ruined-destroyed')
        .sort((a, b) => a.built_year - b.built_year || a.rank - b.rank)
        .slice(0, 10),
  },
  {
    id: 'fresnel-icons',
    title: 'Hyperradiant & First-Order Fresnel Icons',
    shortTitle: 'Fresnel Icons',
    eyebrow: 'Top 10 Catadioptric Optics',
    description:
      'Colossal multi-tonne glass Fresnel landfall optics—combining the atlas’s twin hyperradiant giants with its farthest-reaching first-order revolving lanterns.',
    metricLabel: 'Lens / Range',
    getMetric: (l) =>
      `${l.lens_class_id === 'hyperradiant-fresnel' ? 'Hyper' : '1st Ord.'} · ${formatRangeShort(l.range_nm)}`,
    filterSort: (list) =>
      list
        .filter((l) => l.lens_class_id === 'hyperradiant-fresnel' || l.lens_class_id === 'first-order-fresnel')
        .sort((a, b) => {
          const ah = a.lens_class_id === 'hyperradiant-fresnel' ? 0 : 1;
          const bh = b.lens_class_id === 'hyperradiant-fresnel' ? 0 : 1;
          if (ah !== bh) return ah - bh;
          return b.range_nm - a.range_nm || b.tower_height_m - a.tower_height_m;
        })
        .slice(0, 10),
  },
  {
    id: 'us-east-outer-banks',
    title: 'US East Coast & Outer Banks',
    shortTitle: 'US East & Outer Banks',
    eyebrow: 'Top 10 Atlantic Icons',
    description:
      'America’s tallest brick coastal guardians across North Carolina’s Graveyard of the Atlantic, Long Island, New Jersey, and Florida’s barrier islands ranked by structural tower height.',
    metricLabel: 'Tower / Range',
    getMetric: (l) => `${formatHeightShort(l.tower_height_m)} · ${formatRangeShort(l.range_nm)}`,
    filterSort: (list) =>
      list
        .filter((l) => l.region_id === 'us-east-gulf')
        .sort((a, b) => b.tower_height_m - a.tower_height_m || a.rank - b.rank)
        .slice(0, 10),
  },
  {
    id: 'great-lakes-pacific',
    title: 'Great Lakes & Pacific Coast',
    shortTitle: 'Great Lakes & Pacific',
    eyebrow: 'Top 10 Fog & Bluff Beacons',
    description:
      'All ten profiled Pacific cliff and Great Lakes freshwater beacons—from California’s seismic Point Arena tower and Cape Disappointment’s alternating beam to Minnesota’s Split Rock.',
    metricLabel: 'Focal Plane',
    getMetric: (l) => `${formatHeightShort(l.focal_height_m)} · ${formatRangeShort(l.range_nm)}`,
    filterSort: (list) =>
      list
        .filter((l) => l.region_id === 'us-west-great-lakes')
        .sort((a, b) => b.focal_height_m - a.focal_height_m || a.rank - b.rank)
        .slice(0, 10),
  },
  {
    id: 'historic-unesco',
    title: 'Historic & UNESCO Lighthouses',
    shortTitle: 'Historic & UNESCO',
    eyebrow: 'Top 10 World Heritage Beacons',
    description:
      'All six UNESCO-inscribed light stations paired with four era-defining world beacons—from the lost Wonder of Alexandria and Genoa’s twin-tier tower to Ireland’s Hook Head and Brittany’s Créac’h.',
    metricLabel: 'Status / Built',
    getMetric: (l) => `${l.unesco ? 'UNESCO' : 'Icon'} · ${formatBuiltYear(l.built_year)}`,
    filterSort: (list) =>
      list
        .filter((l) => l.unesco || HISTORIC_UNESCO_EXTRA_IDS.has(l.id))
        .sort((a, b) => {
          if (a.unesco !== b.unesco) return a.unesco ? -1 : 1;
          return a.built_year - b.built_year || a.rank - b.rank;
        })
        .slice(0, 10),
  },
];

export const listsMap = new Map<string, ListDef>(LIST_DEFS.map((l) => [l.id, l]));
