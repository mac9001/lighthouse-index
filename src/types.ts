export type CrosslinkSite = 'landmark' | 'castle' | 'wreck';
export type FlashColor = 'white' | 'red' | 'green' | 'amber' | 'alt-wr';
export type LightColor = 'white' | 'red' | 'green' | 'amber' | 'off';

export interface Region {
  id: string;
  name: string;
  sort_order: number;
  description: string;
}

export interface Architecture {
  id: string;
  name: string;
  sort_order: number;
  description: string;
}

export interface LensClass {
  id: string;
  name: string;
  sort_order: number;
  description: string;
}

export interface Era {
  id: string;
  name: string;
  sort_order: number;
  description: string;
}

export interface Status {
  id: string;
  name: string;
  sort_order: number;
  description: string;
}

export interface Country {
  id: string;
  name: string;
  iso2: string;
  region_id: string;
}

export interface LighthouseCrosslink {
  target_site: CrosslinkSite;
  target_slug: string;
  target_name: string;
  relation_note: string;
}

export interface Lighthouse {
  rank: number;
  id: string;
  name: string;
  country_id: string;
  country_name: string;
  country_iso2: string;
  region_id: string;
  region_name: string;
  locality: string;
  architecture_id: string;
  lens_class_id: string;
  era_id: string;
  status_id: string;
  built_year: number;
  built_display: string;
  automated_year: number | null;
  tower_height_m: number;
  focal_height_m: number;
  range_nm: number;
  light_characteristic: string;
  flash_period_s: number;
  flash_color: FlashColor;
  unesco: boolean;
  lat: number;
  lon: number;
  wikipedia_slug: string;
  summary: string;
  architecture_note: string;
  history_note: string;
  tower_height_rank: number;
  focal_height_rank: number;
  range_rank: number;
  age_rank: number;
  crosslinks: LighthouseCrosslink[];
}

export interface LighthousesDataset {
  generatedAt: string;
  counts: {
    lighthouses: number;
    regions: number;
    architectures: number;
    lens_classes: number;
    eras: number;
    statuses: number;
    countries: number;
    unesco: number;
    crosslinks: number;
  };
  regions: Region[];
  architectures: Architecture[];
  lens_classes: LensClass[];
  eras: Era[];
  statuses: Status[];
  countries: Country[];
  lighthouses: Lighthouse[];
}

export interface ListDef {
  id: string;
  title: string;
  shortTitle: string;
  eyebrow: string;
  description: string;
  metricLabel: string;
  getMetric: (l: Lighthouse) => string;
  filterSort: (lighthouses: Lighthouse[]) => Lighthouse[];
}
