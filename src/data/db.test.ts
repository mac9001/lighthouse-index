import { describe, expect, it } from 'vitest';
import { buildPhaseGradient, buildWaapiKeyframes, parseLightCharacteristic } from '../lib/flashPattern';
import {
  architecturesMap,
  calculateHorizonRange,
  countriesMap,
  dataset,
  erasMap,
  formatBuiltYear,
  formatCoords,
  formatHeight,
  formatRange,
  lensClassesMap,
  lighthousesMap,
  LIST_DEFS,
  regionsMap,
  statusesMap,
} from './db';

const REQUIRED_FLAGSHIPS = [
  'lighthouse-of-alexandria',
  'tower-of-hercules',
  'lanterna-di-genova',
  'phare-de-cordouan',
  'eddystone-lighthouse',
  'bell-rock-lighthouse',
  'phare-de-la-jument',
  'ar-men-lighthouse',
  'phare-de-creach',
  'fastnet-lighthouse',
  'bishop-rock-lighthouse',
  'beachy-head-lighthouse',
  'south-stack-lighthouse',
  'hook-lighthouse',
  'cape-hatteras-lighthouse',
  'cape-henry-lighthouse',
  'boston-light',
  'portland-head-light',
  'split-rock-lighthouse',
  'pigeon-point-lighthouse',
  'cape-blanco-lighthouse',
  'yaquina-head-lighthouse',
  'cape-disappointment-lighthouse',
  'point-reyes-lighthouse',
  'montauk-point-light',
  'fire-island-lighthouse',
  'cape-may-lighthouse',
  'barnegat-lighthouse',
  'key-west-lighthouse',
  'st-augustine-lighthouse',
  'tybee-island-light',
  'currituck-beach-lighthouse',
  'bodie-island-lighthouse',
  'peggys-cove-lighthouse',
  'cape-spear-lighthouse',
  'sambro-island-lighthouse',
  'west-point-lighthouse',
  'cape-byron-lighthouse',
  'cape-leeuwin-lighthouse',
  'macquarie-lighthouse',
  'cape-otway-lighthouse',
  'cape-agulhas-lighthouse',
  'cape-point-lighthouse',
  'green-point-lighthouse',
  'jeddah-light',
  'kopu-lighthouse',
  'cabo-da-roca-lighthouse',
  'cabo-de-sao-vicente-lighthouse',
  'les-eclaireurs-lighthouse',
  'cape-horn-lighthouse',
  'galle-lighthouse',
  'inubosaki-lighthouse',
  'waglan-island-lighthouse',
  'enoshima-sea-candle',
];

describe('Lighthouses Index normalized dataset', () => {
  it('contains exactly 100 unique lighthouses ranked 1..100', () => {
    expect(dataset.lighthouses).toHaveLength(100);
    expect(dataset.counts.lighthouses).toBe(100);
    const ids = new Set(dataset.lighthouses.map((l) => l.id));
    expect(ids.size).toBe(100);
    const ranks = dataset.lighthouses.map((l) => l.rank).sort((a, b) => a - b);
    expect(ranks).toEqual(Array.from({ length: 100 }, (_, i) => i + 1));
  });

  it('includes all required flagship lighthouses', () => {
    for (const id of REQUIRED_FLAGSHIPS) {
      expect(lighthousesMap.has(id), `Missing required lighthouse: ${id}`).toBe(true);
    }
  });

  it('covers 7 regions, 6 architectures, 7 lens classes, 5 eras, 4 statuses, and 30+ countries with zero unused lookups', () => {
    expect(dataset.regions).toHaveLength(7);
    expect(dataset.architectures).toHaveLength(6);
    expect(dataset.lens_classes).toHaveLength(7);
    expect(dataset.eras).toHaveLength(5);
    expect(dataset.statuses).toHaveLength(4);
    expect(dataset.countries.length).toBeGreaterThanOrEqual(30);

    const usedCountries = new Set(dataset.lighthouses.map((l) => l.country_id));
    expect(usedCountries.size).toBe(dataset.countries.length);
  });

  it('enforces valid foreign keys, numeric bounds, coordinates, and rankings', () => {
    for (const l of dataset.lighthouses) {
      expect(countriesMap.has(l.country_id), `${l.id} invalid country_id`).toBe(true);
      expect(regionsMap.has(l.region_id), `${l.id} invalid region_id`).toBe(true);
      expect(architecturesMap.has(l.architecture_id), `${l.id} invalid architecture_id`).toBe(true);
      expect(lensClassesMap.has(l.lens_class_id), `${l.id} invalid lens_class_id`).toBe(true);
      expect(erasMap.has(l.era_id), `${l.id} invalid era_id`).toBe(true);
      expect(statusesMap.has(l.status_id), `${l.id} invalid status_id`).toBe(true);

      expect(l.tower_height_m).toBeGreaterThan(0);
      expect(l.focal_height_m).toBeGreaterThan(0);
      expect(l.range_nm).toBeGreaterThanOrEqual(0);
      expect(l.lat).toBeGreaterThanOrEqual(-90);
      expect(l.lat).toBeLessThanOrEqual(90);
      expect(l.lon).toBeGreaterThanOrEqual(-180);
      expect(l.lon).toBeLessThanOrEqual(180);
      if (l.automated_year !== null) {
        expect(l.automated_year).toBeGreaterThanOrEqual(l.built_year);
      }

      expect(l.tower_height_rank).toBeGreaterThanOrEqual(1);
      expect(l.tower_height_rank).toBeLessThanOrEqual(100);
      expect(l.focal_height_rank).toBeGreaterThanOrEqual(1);
      expect(l.range_rank).toBeGreaterThanOrEqual(1);
      expect(l.age_rank).toBeGreaterThanOrEqual(1);
      expect(l.wikipedia_slug.length).toBeGreaterThan(0);
      expect(['white', 'red', 'green', 'amber', 'alt-wr']).toContain(l.flash_color);
    }
  });

  it('produces 8 Top 10 lists with 10 unique entries each', () => {
    expect(LIST_DEFS).toHaveLength(8);
    for (const def of LIST_DEFS) {
      const items = def.filterSort(dataset.lighthouses);
      expect(items, `List ${def.id} length`).toHaveLength(10);
      const unique = new Set(items.map((x) => x.id));
      expect(unique.size, `List ${def.id} uniqueness`).toBe(10);
    }
  });

  it('validates crosslinks and formatting helpers', () => {
    expect(dataset.counts.crosslinks).toBeGreaterThan(20);
    for (const l of dataset.lighthouses) {
      for (const link of l.crosslinks) {
        expect(['landmark', 'castle', 'wreck']).toContain(link.target_site);
        expect(link.target_slug.length).toBeGreaterThan(0);
      }
    }

    expect(formatHeight(63.6)).toContain('63.6 m');
    expect(formatHeight(63.6)).toContain('209 ft');
    expect(formatRange(27)).toContain('27 NM');
    expect(formatRange(0)).toBe('Unlit / Museum');
    expect(formatBuiltYear(-280)).toBe('280 BCE');
    expect(formatBuiltYear(1870)).toBe('1870 CE');
    expect(formatCoords(50.1836, -4.2647)).toBe('50.184° N, 4.265° W');
    expect(formatCoords(-34.8286, 20.0094)).toBe('34.829° S, 20.009° E');
  });

  it('calculates geographic horizon range accurately', () => {
    const r = calculateHorizonRange(49, 9);
    // 2.08 * (7 + 3) = 20.8 NM
    expect(r.lightHorizonNm).toBeCloseTo(14.6, 1);
    expect(r.observerHorizonNm).toBeCloseTo(6.2, 1);
    expect(r.totalNm).toBeCloseTo(20.8, 1);
    expect(r.totalKm).toBeCloseTo(38.5, 1);
  });
});

describe('IALA flash-pattern parser', () => {
  it('parses single flashing white light', () => {
    const p = parseLightCharacteristic('Fl W 10s');
    expect(p.kind).toBe('flashing');
    expect(p.periodS).toBe(10);
    expect(p.color).toBe('white');
    expect(p.segments.filter((s) => s.on)).toHaveLength(1);
    expect(p.litDutyPct).toBeGreaterThan(0);
    expect(p.litDutyPct).toBeLessThan(35);
    expect(buildPhaseGradient(p)).toContain('linear-gradient');
  });

  it('parses group flashing and composite group flashing', () => {
    const g2 = parseLightCharacteristic('Fl(2) W 15s');
    expect(g2.kind).toBe('group-flashing');
    expect(g2.groups).toEqual([2]);
    expect(g2.segments.filter((s) => s.on)).toHaveLength(2);

    const g21 = parseLightCharacteristic('Fl(2+1) W 30s');
    expect(g21.kind).toBe('composite-flashing');
    expect(g21.groups).toEqual([2, 1]);
    expect(g21.segments.filter((s) => s.on)).toHaveLength(3);
  });

  it('parses occulting lights with > 50% duty cycle', () => {
    const oc = parseLightCharacteristic('Oc(2+1) W 12s');
    expect(oc.kind).toBe('occulting');
    expect(oc.segments.filter((s) => !s.on)).toHaveLength(3);
    expect(oc.litDutyPct).toBeGreaterThan(50);

    const ocR = parseLightCharacteristic('Oc R 4s');
    expect(ocR.kind).toBe('occulting');
    expect(ocR.color).toBe('red');
    expect(ocR.segments.filter((s) => !s.on)).toHaveLength(1);
  });

  it('parses isophase, alternating, fixed, and quick lights safely', () => {
    const iso = parseLightCharacteristic('Iso W 4s');
    expect(iso.kind).toBe('isophase');
    expect(iso.litDutyPct).toBe(50);

    const al = parseLightCharacteristic('Al WR 30s');
    expect(al.kind).toBe('alternating');
    expect(al.color).toBe('alt-wr');
    const colors = al.segments.filter((s) => s.on).map((s) => s.color);
    expect(colors).toEqual(['white', 'red']);

    const fixed = parseLightCharacteristic('F W', 0, 'amber');
    expect(fixed.kind).toBe('fixed');
    expect(fixed.litDutyPct).toBe(100);
    expect(fixed.segments).toHaveLength(1);

    const q = parseLightCharacteristic('Q W');
    expect(q.kind).toBe('quick');
    expect(q.wcagCapped).toBe(true);
    expect(q.visualPeriodS).toBeGreaterThanOrEqual(1.0);
  });

  it('parses every light characteristic in lighthouses.json with valid WAAPI keyframes', () => {
    for (const l of dataset.lighthouses) {
      const p = parseLightCharacteristic(l.light_characteristic, l.flash_period_s, l.flash_color);
      expect(p.segments.length, `${l.id} segments`).toBeGreaterThan(0);
      const totalWidth = p.segments.reduce((acc, s) => acc + s.widthPct, 0);
      expect(totalWidth, `${l.id} width sum`).toBeGreaterThan(99);
      expect(totalWidth, `${l.id} width sum`).toBeLessThan(101);
      const kf = buildWaapiKeyframes(p);
      expect(kf.length, `${l.id} keyframes`).toBeGreaterThan(0);
    }
  });
});
