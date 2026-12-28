import { useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BeaconFlashIndicator } from '../components/BeaconFlashIndicator';
import { FaqAccordion } from '../components/FaqAccordion';
import { LighthouseCard } from '../components/LighthouseCard';
import { ResponsiveTable } from '../components/ResponsiveTable';
import {
  architecturesMap,
  dataset,
  formatHeightShort,
  formatRangeShort,
  lensClassesMap,
  statusesMap,
} from '../data/db';
import { HOME_FAQS } from '../data/prose';

type SortKey = 'rank' | 'tower' | 'focal' | 'range' | 'oldest' | 'name';

export function LighthousesPage() {
  const uid = useId();
  const [query, setQuery] = useState('');
  const [regionId, setRegionId] = useState('all');
  const [archId, setArchId] = useState('all');
  const [lensId, setLensId] = useState('all');
  const [eraId, setEraId] = useState('all');
  const [statusId, setStatusId] = useState('all');
  const [unescoOnly, setUnescoOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortKey>('rank');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = dataset.lighthouses.filter((l) => {
      if (regionId !== 'all' && l.region_id !== regionId) return false;
      if (archId !== 'all' && l.architecture_id !== archId) return false;
      if (lensId !== 'all' && l.lens_class_id !== lensId) return false;
      if (eraId !== 'all' && l.era_id !== eraId) return false;
      if (statusId !== 'all' && l.status_id !== statusId) return false;
      if (unescoOnly && !l.unesco) return false;
      if (q) {
        const hay = `${l.name} ${l.country_name} ${l.locality} ${l.light_characteristic} ${l.summary}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return list.sort((a, b) => {
      if (sortBy === 'tower') return b.tower_height_m - a.tower_height_m || a.rank - b.rank;
      if (sortBy === 'focal') return b.focal_height_m - a.focal_height_m || a.rank - b.rank;
      if (sortBy === 'range') return b.range_nm - a.range_nm || b.focal_height_m - a.focal_height_m;
      if (sortBy === 'oldest') return a.built_year - b.built_year || a.rank - b.rank;
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      return a.rank - b.rank;
    });
  }, [query, regionId, archId, lensId, eraId, statusId, unescoOnly, sortBy]);

  return (
    <div className="container page-flow">
      <header className="group-header">
        <p className="eyebrow">Complete Directory &middot; {dataset.counts.lighthouses} Beacons</p>
        <h1>All Coastal, Rock &amp; Great Lakes Lighthouses</h1>
        <p className="hero-lead">
          Filter all 100 profiled lighthouses by region, structural architecture, Fresnel lens class, era, operational
          status, or UNESCO designation—then inspect live IALA flash patterns across cards or switch to a sortable
          responsive table.
        </p>
      </header>

      <section className="filter-panel" aria-label="Filter lighthouses">
        <div className="search-toolbar">
          <label htmlFor={`${uid}-q`} className="visually-hidden">
            Search lighthouses
          </label>
          <input
            id={`${uid}-q`}
            type="search"
            className="search-input"
            placeholder="Search name, locality, country, or flash pattern (e.g. Fl(2))..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />

          <label htmlFor={`${uid}-sort`} className="visually-hidden">
            Sort results
          </label>
          <select
            id={`${uid}-sort`}
            className="select-input"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
          >
            <option value="rank">Sort: Atlas Rank</option>
            <option value="tower">Sort: Tallest Tower</option>
            <option value="focal">Sort: Highest Focal Plane</option>
            <option value="range">Sort: Longest Range (NM)</option>
            <option value="oldest">Sort: Oldest Built</option>
            <option value="name">Sort: A–Z Name</option>
          </select>

          <div className="mode-switcher" role="group" aria-label="View mode">
            <button
              type="button"
              className={`tab-btn${viewMode === 'grid' ? ' active' : ''}`}
              onClick={() => setViewMode('grid')}
            >
              Cards
            </button>
            <button
              type="button"
              className={`tab-btn${viewMode === 'table' ? ' active' : ''}`}
              onClick={() => setViewMode('table')}
            >
              Table
            </button>
          </div>
        </div>

        <div className="filter-row">
          <select
            aria-label="Filter by region"
            className="select-input"
            value={regionId}
            onChange={(e) => setRegionId(e.target.value)}
          >
            <option value="all">All Regions (7)</option>
            {dataset.regions.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by architecture"
            className="select-input"
            value={archId}
            onChange={(e) => setArchId(e.target.value)}
          >
            <option value="all">All Architectures (6)</option>
            {dataset.architectures.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by lens class"
            className="select-input"
            value={lensId}
            onChange={(e) => setLensId(e.target.value)}
          >
            <option value="all">All Lens Classes (7)</option>
            {dataset.lens_classes.map((lc) => (
              <option key={lc.id} value={lc.id}>
                {lc.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by historical era"
            className="select-input"
            value={eraId}
            onChange={(e) => setEraId(e.target.value)}
          >
            <option value="all">All Eras (5)</option>
            {dataset.eras.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by status"
            className="select-input"
            value={statusId}
            onChange={(e) => setStatusId(e.target.value)}
          >
            <option value="all">All Statuses (4)</option>
            {dataset.statuses.map((st) => (
              <option key={st.id} value={st.id}>
                {st.name}
              </option>
            ))}
          </select>

          <label className="checkbox-label" htmlFor={`${uid}-unesco`}>
            <input
              id={`${uid}-unesco`}
              type="checkbox"
              className="brand-checkbox"
              checked={unescoOnly}
              onChange={(e) => setUnescoOnly(e.target.checked)}
            />
            <span>UNESCO only ({dataset.counts.unesco})</span>
          </label>
        </div>

        <p className="results-meta">
          Showing <strong>{filtered.length}</strong> of {dataset.counts.lighthouses} lighthouses.
        </p>
      </section>

      {viewMode === 'grid' ? (
        <section className="lh-grid" aria-label="Filtered lighthouses grid">
          {filtered.map((l) => (
            <LighthouseCard key={l.id} lighthouse={l} />
          ))}
        </section>
      ) : (
        <ResponsiveTable
          caption={`Filtered directory showing ${filtered.length} lighthouses`}
          headers={['Lighthouse', 'Country', 'Architecture', 'Lens', 'Flash Pattern', 'Tower', 'Focal', 'Range']}
          rows={filtered.map((l) => ({
            key: l.id,
            header: <Link to={`/lighthouses/${l.id}/`}>{l.name}</Link>,
            numericIndices: [5, 6, 7],
            cells: [
              <Link key="country" to={`/countries/${l.country_id}/`}>{l.country_name}</Link>,
              architecturesMap.get(l.architecture_id)?.name ?? l.architecture_id,
              lensClassesMap.get(l.lens_class_id)?.name ?? l.lens_class_id,
              <BeaconFlashIndicator
                key="flash"
                characteristic={l.light_characteristic}
                periodS={l.flash_period_s}
                flashColor={l.flash_color}
                variant="card"
              />,
              <span key="tw" className="mono">{formatHeightShort(l.tower_height_m)}</span>,
              <span key="fc" className="mono">{formatHeightShort(l.focal_height_m)}</span>,
              <span key="rg" className="mono">{formatRangeShort(l.range_nm)}</span>,
            ],
          }))}
        />
      )}

      <article className="editorial-card">
        <h2>How to Read Lighthouse Specifications &amp; Flash Rhythms</h2>
        <p>
          Each beacon entry pairs architectural classification with optical engineering. Wave-swept granite towers rely
          on dovetailed masonry curves to defeat Atlantic surf, while conical brick towers dominate flat sandy barriers
          such as North Carolina’s Outer Banks. Every card displays the tower’s real-world IALA light characteristic as
          a live timing strip—distinguishing single flashes, grouped bursts like <code>Fl(3) W 20s</code>, occulting
          eclipses, isophase pulses, and alternating white-and-red beams.
        </p>
        <p>
          Want to put two towers head-to-head? Open the <Link to="/compare/">Lighthouse Comparer</Link> to synchronize
          both live beacons from zero seconds beside true-scale tower and focal elevation silhouettes, or explore our
          eight curated <Link to="/lists/">Top 10 Lists</Link>. Every entry also carries a full status record:{' '}
          {dataset.statuses.map((s) => statusesMap.get(s.id)?.name).filter(Boolean).join(', ')}.
        </p>
      </article>

      <FaqAccordion items={HOME_FAQS} />
    </div>
  );
}
