import { Link } from 'react-router-dom';
import { BeaconMap } from '../components/BeaconMap';
import { FaqAccordion } from '../components/FaqAccordion';
import { HorizonRangeCalculator } from '../components/HorizonRangeCalculator';
import { LighthouseCard } from '../components/LighthouseCard';
import { dataset, getGlobalAverages, LIST_DEFS } from '../data/db';
import { HOME_FAQS } from '../data/prose';

export function HomePage() {
  const featured = dataset.lighthouses.slice(0, 9);
  const globalAvg = getGlobalAverages();
  const tallest = [...dataset.lighthouses]
    .sort((a, b) => b.tower_height_m - a.tower_height_m || a.rank - b.rank)
    .slice(0, 5);
  const longestRange = [...dataset.lighthouses]
    .sort((a, b) => b.range_nm - a.range_nm || b.focal_height_m - a.focal_height_m)
    .slice(0, 5);

  return (
    <div className="container page-flow">
      <section className="hero-card">
        <p className="eyebrow">Global Maritime Atlas &middot; 100 Coastal Beacons</p>
        <h1>Lighthouses Index</h1>
        <p className="hero-lead">
          Explore 100 iconic coastal, wave-swept rock, and Great Lakes lighthouses across {dataset.counts.countries}{' '}
          countries and seven ocean regions. Every dossier features a live animated IALA flash-pattern beacon, Fresnel
          lens taxonomy, Natural Earth coastal mapping, and an interactive geographic horizon-range calculator.
        </p>
        <div className="hero-actions">
          <Link to="/lighthouses/" className="btn-primary">
            Browse All 100 Lighthouses
          </Link>
          <Link to="/lists/" className="btn-secondary">
            Explore Top 10 Lists
          </Link>
          <Link to="/compare/" className="btn-secondary">
            Compare Flash Patterns
          </Link>
        </div>
        <dl className="hero-stats">
          <div>
            <dt>Lighthouses</dt>
            <dd>{dataset.counts.lighthouses}</dd>
          </div>
          <div>
            <dt>Countries</dt>
            <dd>{dataset.counts.countries}</dd>
          </div>
          <div>
            <dt>Active Beacons</dt>
            <dd>{globalAvg.activeCount}</dd>
          </div>
          <div>
            <dt>Fresnel Optics</dt>
            <dd>{globalAvg.fresnelCount}</dd>
          </div>
          <div>
            <dt>Avg Range</dt>
            <dd>{globalAvg.rangeNm} NM</dd>
          </div>
        </dl>
      </section>

      <section className="section-block">
        <div className="section-head">
          <div>
            <p className="eyebrow">Interactive World Map</p>
            <h2>Global Distribution of Historic &amp; Active Beacons</h2>
          </div>
          <p className="muted">
            Select any coastal marker to open its dossier. Bright amber circles denote UNESCO World Heritage sites.
          </p>
        </div>
        <BeaconMap lighthouses={dataset.lighthouses} height={440} defaultZoom={false} />
      </section>

      <section className="section-block">
        <div className="section-head">
          <div>
            <p className="eyebrow">Featured Icons</p>
            <h2>World-Defining Coastal &amp; Offshore Beacons</h2>
          </div>
          <Link to="/lighthouses/">View full directory &rarr;</Link>
        </div>
        <div className="lh-grid">
          {featured.map((l) => (
            <LighthouseCard key={l.id} lighthouse={l} />
          ))}
        </div>
      </section>

      <HorizonRangeCalculator initialFocalHeightM={49} nominalRangeNm={24} />

      <section className="split-lists">
        <div className="panel-card">
          <p className="eyebrow">Tower Height</p>
          <h2>Tallest Lighthouses Worldwide</h2>
          <ol className="rank-list">
            {tallest.map((l) => (
              <li key={l.id}>
                <Link to={`/lighthouses/${l.id}/`}>{l.name}</Link>
                <span className="mono amber-text">{l.tower_height_m} m</span>
              </li>
            ))}
          </ol>
          <p className="panel-link">
            <Link to="/lists/tallest-lighthouses/">Open full Top 10 Tallest list &rarr;</Link>
          </p>
        </div>
        <div className="panel-card">
          <p className="eyebrow">Luminous Reach</p>
          <h2>Longest Nominal Light Range</h2>
          <ol className="rank-list">
            {longestRange.map((l) => (
              <li key={l.id}>
                <Link to={`/lighthouses/${l.id}/`}>{l.name}</Link>
                <span className="mono chalk-text">{l.range_nm} NM</span>
              </li>
            ))}
          </ol>
          <p className="panel-link">
            <Link to="/lists/longest-range/">Open full Longest Range list &rarr;</Link>
          </p>
        </div>
      </section>

      <section className="section-block">
        <div className="section-head">
          <div>
            <p className="eyebrow">Curated Rankings</p>
            <h2>Eight Top 10 Lighthouse Lists</h2>
          </div>
          <Link to="/lists/">See all lists &rarr;</Link>
        </div>
        <div className="taxonomy-grid">
          {LIST_DEFS.map((list) => (
            <Link key={list.id} to={`/lists/${list.id}/`} className="taxonomy-tile">
              <span className="eyebrow">{list.eyebrow}</span>
              <h3>{list.shortTitle}</h3>
              <p className="muted">{list.description}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="section-block">
        <p className="eyebrow">Browse By Geography</p>
        <h2>Seven Coastal Regions</h2>
        <div className="taxonomy-grid">
          {dataset.regions.map((r) => {
            const count = dataset.lighthouses.filter((l) => l.region_id === r.id).length;
            return (
              <Link key={r.id} to={`/regions/${r.id}/`} className="taxonomy-tile">
                <span className="mono muted">{count} lighthouses</span>
                <h3>{r.name}</h3>
                <p className="muted">{r.description}</p>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="section-block">
        <p className="eyebrow">Browse By Structure</p>
        <h2>Six Architectural Classes</h2>
        <div className="taxonomy-grid">
          {dataset.architectures.map((a) => {
            const count = dataset.lighthouses.filter((l) => l.architecture_id === a.id).length;
            return (
              <Link key={a.id} to={`/architectures/${a.id}/`} className="taxonomy-tile">
                <span className="mono muted">{count} lighthouses</span>
                <h3>{a.name}</h3>
                <p className="muted">{a.description}</p>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="split-lists">
        <div className="panel-card">
          <p className="eyebrow">Optics</p>
          <h2>Browse By Lens Class</h2>
          <div className="pill-rail" style={{ marginTop: '0.9rem' }}>
            {dataset.lens_classes.map((lc) => {
              const count = dataset.lighthouses.filter((l) => l.lens_class_id === lc.id).length;
              return (
                <Link key={lc.id} to={`/lenses/${lc.id}/`} className="pill-tag link-pill">
                  {lc.name} ({count})
                </Link>
              );
            })}
          </div>
        </div>
        <div className="panel-card">
          <p className="eyebrow">Timeline &amp; Status</p>
          <h2>Browse By Era &amp; Operation</h2>
          <div className="pill-rail" style={{ marginTop: '0.9rem' }}>
            {dataset.eras.map((e) => {
              const count = dataset.lighthouses.filter((l) => l.era_id === e.id).length;
              return (
                <Link key={e.id} to={`/eras/${e.id}/`} className="pill-tag link-pill">
                  {e.name} ({count})
                </Link>
              );
            })}
            {dataset.statuses.map((st) => {
              const count = dataset.lighthouses.filter((l) => l.status_id === st.id).length;
              return (
                <Link key={st.id} to={`/statuses/${st.id}/`} className="pill-tag link-pill">
                  {st.name} ({count})
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <article className="editorial-card">
        <p className="eyebrow">Reference Methodology</p>
        <h2>Optics, Geometry &amp; Wave Engineering at Sea</h2>
        <p>
          Every lighthouse solves two interlocking physics problems: keeping a structure upright against hurricane winds
          and breaking ocean surf, and bending fragile lamplight horizontally across Earth’s curvature so mariners spot
          dangers miles before landfall. From Hellenistic Alexandria’s stepped limestone Pharos and John Smeaton’s
          dovetailed Eddystone granite curve to Augustin-Jean Fresnel’s 1823 concentric glass prisms tested atop
          Cordouan, coastal beacons document over two millennia of practical optical and civil engineering.
        </p>
        <p>
          Lighthouses Index compiles 100 landmark coastal, offshore rock, and Great Lakes beacons inside a normalized
          SQLite database across {dataset.counts.countries} nations. Every record pairs exact coordinates, tower and
          focal plane heights, nominal luminous range, Fresnel lens class, operational status, and standard IALA flash
          characteristics driving live, reduced-motion-safe phase timing indicators.
        </p>
      </article>

      <FaqAccordion items={HOME_FAQS} />
    </div>
  );
}
