// Builds db/lighthouses.sqlite (foreign keys + CHECK constraints enforced) and src/data/lighthouses.json from db/seed/*.csv.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let q = false;
  const s = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (q) {
      if (ch === '"' && s[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        q = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      q = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && s[i + 1] === '\n') i++;
      row.push(cell);
      cell = '';
      if (row.some((v) => v !== '')) rows.push(row);
      row = [];
    } else {
      cell += ch;
    }
  }
  if (cell !== '' || row.length) {
    row.push(cell);
    if (row.some((v) => v !== '')) rows.push(row);
  }
  const head = rows.shift() ?? [];
  return rows.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])));
}

const seed = (name) => parseCsv(readFileSync(`${root}db/seed/${name}.csv`, 'utf8'));
const dbPath = `${root}db/lighthouses.sqlite`;
if (existsSync(dbPath)) rmSync(dbPath);

const db = new DatabaseSync(dbPath);
db.exec(`
PRAGMA foreign_keys = ON;
CREATE TABLE regions (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL,
  description TEXT NOT NULL
);
CREATE TABLE architectures (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL,
  description TEXT NOT NULL
);
CREATE TABLE lens_classes (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL,
  description TEXT NOT NULL
);
CREATE TABLE eras (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL,
  description TEXT NOT NULL
);
CREATE TABLE statuses (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL,
  description TEXT NOT NULL
);
CREATE TABLE countries (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  iso2 TEXT NOT NULL UNIQUE,
  region_id TEXT NOT NULL REFERENCES regions(id)
);
CREATE TABLE lighthouses (
  rank INTEGER PRIMARY KEY,
  id TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  country_id TEXT NOT NULL REFERENCES countries(id),
  region_id TEXT NOT NULL REFERENCES regions(id),
  locality TEXT NOT NULL,
  architecture_id TEXT NOT NULL REFERENCES architectures(id),
  lens_class_id TEXT NOT NULL REFERENCES lens_classes(id),
  era_id TEXT NOT NULL REFERENCES eras(id),
  status_id TEXT NOT NULL REFERENCES statuses(id),
  built_year INTEGER NOT NULL,
  built_display TEXT NOT NULL,
  automated_year INTEGER CHECK (automated_year IS NULL OR automated_year >= built_year),
  tower_height_m REAL NOT NULL CHECK (tower_height_m > 0),
  focal_height_m REAL NOT NULL CHECK (focal_height_m > 0),
  range_nm REAL NOT NULL CHECK (range_nm >= 0),
  light_characteristic TEXT NOT NULL,
  flash_period_s REAL NOT NULL CHECK (flash_period_s >= 0),
  flash_color TEXT NOT NULL CHECK (flash_color IN ('white', 'red', 'green', 'amber', 'alt-wr')),
  unesco INTEGER NOT NULL CHECK (unesco IN (0, 1)),
  lat REAL NOT NULL CHECK (lat BETWEEN -90 AND 90),
  lon REAL NOT NULL CHECK (lon BETWEEN -180 AND 180),
  wikipedia_slug TEXT NOT NULL,
  summary TEXT NOT NULL,
  architecture_note TEXT NOT NULL,
  history_note TEXT NOT NULL
);
CREATE TABLE lighthouse_crosslinks (
  lighthouse_id TEXT NOT NULL REFERENCES lighthouses(id),
  target_site TEXT NOT NULL CHECK (target_site IN ('landmark', 'castle', 'wreck')),
  target_slug TEXT NOT NULL,
  target_name TEXT NOT NULL,
  relation_note TEXT NOT NULL,
  PRIMARY KEY (lighthouse_id, target_site, target_slug)
);
`);

const tables = [
  'regions',
  'architectures',
  'lens_classes',
  'eras',
  'statuses',
  'countries',
  'lighthouses',
  'lighthouse_crosslinks',
];

db.exec('BEGIN');
for (const table of tables) {
  const rows = seed(table);
  if (!rows.length) continue;
  const cols = Object.keys(rows[0]);
  const stmt = db.prepare(`INSERT INTO ${table} (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`);
  rows.forEach((row, i) => {
    try {
      stmt.run(...cols.map((c) => (row[c] === '' ? null : row[c])));
    } catch (err) {
      throw new Error(`db/seed/${table}.csv row ${i + 2}: ${err.message}\n${JSON.stringify(row)}`);
    }
  });
}
db.exec('COMMIT');

const all = (sql) => db.prepare(sql).all();
const regions = all('SELECT * FROM regions ORDER BY sort_order');
const architectures = all('SELECT * FROM architectures ORDER BY sort_order');
const lensClasses = all('SELECT * FROM lens_classes ORDER BY sort_order');
const eras = all('SELECT * FROM eras ORDER BY sort_order');
const statuses = all('SELECT * FROM statuses ORDER BY sort_order');
const countries = all('SELECT * FROM countries ORDER BY name');
const countryById = new Map(countries.map((c) => [c.id, c]));
const regionById = new Map(regions.map((r) => [r.id, r]));
const lhRows = all('SELECT * FROM lighthouses ORDER BY rank');
const crossRows = all('SELECT * FROM lighthouse_crosslinks ORDER BY lighthouse_id, target_site, target_name');

const normalizedRows = lhRows.map((l) => ({
  ...l,
  unesco: Boolean(l.unesco),
  automated_year: l.automated_year === null ? null : Number(l.automated_year),
}));

const byTowerHeight = [...normalizedRows].sort((a, b) => b.tower_height_m - a.tower_height_m || a.rank - b.rank);
const towerHeightRank = new Map(byTowerHeight.map((l, i) => [l.id, i + 1]));

const byFocalHeight = [...normalizedRows].sort((a, b) => b.focal_height_m - a.focal_height_m || a.rank - b.rank);
const focalHeightRank = new Map(byFocalHeight.map((l, i) => [l.id, i + 1]));

const byRange = [...normalizedRows].sort((a, b) => b.range_nm - a.range_nm || b.focal_height_m - a.focal_height_m || a.rank - b.rank);
const rangeRank = new Map(byRange.map((l, i) => [l.id, i + 1]));

const byAge = [...normalizedRows].sort((a, b) => a.built_year - b.built_year || a.rank - b.rank);
const ageRank = new Map(byAge.map((l, i) => [l.id, i + 1]));

const lighthouses = normalizedRows.map((l) => {
  const country = countryById.get(l.country_id);
  const region = regionById.get(l.region_id);
  const crosslinks = crossRows
    .filter((x) => x.lighthouse_id === l.id)
    .map((x) => ({
      target_site: x.target_site,
      target_slug: x.target_slug,
      target_name: x.target_name,
      relation_note: x.relation_note,
    }));
  return {
    ...l,
    country_name: country?.name ?? l.country_id,
    country_iso2: country?.iso2 ?? l.country_id.toUpperCase(),
    region_name: region?.name ?? l.region_id,
    tower_height_rank: towerHeightRank.get(l.id),
    focal_height_rank: focalHeightRank.get(l.id),
    range_rank: rangeRank.get(l.id),
    age_rank: ageRank.get(l.id),
    crosslinks,
  };
});

// Verify every country has at least 1 lighthouse
const usedCountries = new Set(lighthouses.map((l) => l.country_id));
const unused = countries.filter((c) => !usedCountries.has(c.id)).map((c) => c.id);
if (unused.length > 0) {
  throw new Error(`Unused countries in countries.csv: ${unused.join(', ')}`);
}

const dataset = {
  generatedAt: new Date().toISOString(),
  counts: {
    lighthouses: lighthouses.length,
    regions: regions.length,
    architectures: architectures.length,
    lens_classes: lensClasses.length,
    eras: eras.length,
    statuses: statuses.length,
    countries: countries.length,
    unesco: lighthouses.filter((l) => l.unesco).length,
    crosslinks: crossRows.length,
  },
  regions,
  architectures,
  lens_classes: lensClasses,
  eras,
  statuses,
  countries,
  lighthouses,
};

mkdirSync(`${root}src/data`, { recursive: true });
writeFileSync(`${root}src/data/lighthouses.json`, JSON.stringify(dataset, null, 2), 'utf8');
db.close();
console.log(
  `Built db/lighthouses.sqlite and src/data/lighthouses.json: ${lighthouses.length} lighthouses across ${countries.length} countries and ${regions.length} regions, ${crossRows.length} crosslinks.`
);
