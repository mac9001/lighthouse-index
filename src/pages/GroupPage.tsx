import { Link, useParams } from 'react-router-dom';
import { BeaconFlashIndicator } from '../components/BeaconFlashIndicator';
import { BeaconMap } from '../components/BeaconMap';
import { FaqAccordion } from '../components/FaqAccordion';
import { LighthouseCard } from '../components/LighthouseCard';
import { ResponsiveTable } from '../components/ResponsiveTable';
import {
  architecturesMap,
  countriesMap,
  dataset,
  erasMap,
  formatHeightShort,
  formatRangeShort,
  lensClassesMap,
  regionsMap,
  statusesMap,
} from '../data/db';
import { buildGroupEditorial, buildGroupFaqs, buildGroupStats } from '../data/prose';

export type GroupKind = 'region' | 'architecture' | 'lens' | 'era' | 'status' | 'country';

export function GroupPage({ kind }: { kind: GroupKind }) {
  const { id } = useParams();

  let title = '';
  let eyebrow = '';
  let description = '';
  let items = dataset.lighthouses;
  let peers: Array<{ id: string; name: string; href: string }> = [];
  let parentRegion: { id: string; name: string } | undefined;

  if (kind === 'region') {
    const r = id ? regionsMap.get(id) : undefined;
    if (!r) return <NotFound label="region" id={id} />;
    title = r.name;
    eyebrow = 'Coastal Region Profile';
    description = r.description;
    items = dataset.lighthouses.filter((l) => l.region_id === r.id);
    peers = dataset.regions.filter((x) => x.id !== r.id).map((x) => ({
      id: x.id,
      name: x.name,
      href: `/regions/${x.id}/`,
    }));
  } else if (kind === 'architecture') {
    const a = id ? architecturesMap.get(id) : undefined;
    if (!a) return <NotFound label="architecture class" id={id} />;
    title = a.name;
    eyebrow = 'Architectural Class';
    description = a.description;
    items = dataset.lighthouses.filter((l) => l.architecture_id === a.id);
    peers = dataset.architectures.filter((x) => x.id !== a.id).map((x) => ({
      id: x.id,
      name: x.name,
      href: `/architectures/${x.id}/`,
    }));
  } else if (kind === 'lens') {
    const lc = id ? lensClassesMap.get(id) : undefined;
    if (!lc) return <NotFound label="lens class" id={id} />;
    title = lc.name;
    eyebrow = 'Optical Lens Class';
    description = lc.description;
    items = dataset.lighthouses.filter((l) => l.lens_class_id === lc.id);
    peers = dataset.lens_classes.filter((x) => x.id !== lc.id).map((x) => ({
      id: x.id,
      name: x.name,
      href: `/lenses/${x.id}/`,
    }));
  } else if (kind === 'era') {
    const e = id ? erasMap.get(id) : undefined;
    if (!e) return <NotFound label="era" id={id} />;
    title = e.name;
    eyebrow = 'Historical Era';
    description = e.description;
    items = dataset.lighthouses.filter((l) => l.era_id === e.id);
    peers = dataset.eras.filter((x) => x.id !== e.id).map((x) => ({
      id: x.id,
      name: x.name,
      href: `/eras/${x.id}/`,
    }));
  } else if (kind === 'status') {
    const st = id ? statusesMap.get(id) : undefined;
    if (!st) return <NotFound label="operational status" id={id} />;
    title = st.name;
    eyebrow = 'Operational Status';
    description = st.description;
    items = dataset.lighthouses.filter((l) => l.status_id === st.id);
    peers = dataset.statuses.filter((x) => x.id !== st.id).map((x) => ({
      id: x.id,
      name: x.name,
      href: `/statuses/${x.id}/`,
    }));
  } else {
    const c = id ? countriesMap.get(id) : undefined;
    if (!c) return <NotFound label="country" id={id} />;
    title = c.name;
    parentRegion = regionsMap.get(c.region_id);
    eyebrow = `Country Profile · ${parentRegion?.name ?? c.region_id}`;
    description = `Profiled coastal, offshore rock, and Great Lakes lighthouses in ${c.name} with coordinates, IALA flash characteristics, Fresnel lens specs, and engineering notes.`;
    items = dataset.lighthouses.filter((x) => x.country_id === c.id);
    peers = dataset.countries
      .filter((x) => x.region_id === c.region_id && x.id !== c.id)
      .map((x) => ({
        id: x.id,
        name: x.name,
        href: `/countries/${x.id}/`,
      }));
  }

  const sortedItems = [...items].sort((a, b) => b.tower_height_m - a.tower_height_m || a.rank - b.rank);
  const stats = buildGroupStats(sortedItems);
  const paragraphs = buildGroupEditorial(kind, id ?? '', title, sortedItems);
  const faqs = buildGroupFaqs(kind, title, sortedItems);
  const mapItems =
    kind === 'country' && parentRegion
      ? dataset.lighthouses.filter((l) => l.region_id === parentRegion.id)
      : sortedItems;

  return (
    <div className="container page-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Lighthouses Index</Link>
        <span aria-hidden="true">/</span>
        {parentRegion ? (
          <>
            <Link to={`/regions/${parentRegion.id}/`}>{parentRegion.name}</Link>
            <span aria-hidden="true">/</span>
          </>
        ) : (
          <>
            <Link to="/lighthouses/">Lighthouses</Link>
            <span aria-hidden="true">/</span>
          </>
        )}
        <span aria-current="page">{title}</span>
      </nav>

      <header className="group-header">
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title} Lighthouses</h1>
        <p className="hero-lead">{description}</p>
        <dl className="hero-stats">
          <div>
            <dt>Lighthouses</dt>
            <dd>{stats.count}</dd>
          </div>
          <div>
            <dt>Active</dt>
            <dd>{stats.activeCount}</dd>
          </div>
          <div>
            <dt>Avg Tower</dt>
            <dd>{stats.avgTower} m</dd>
          </div>
          <div>
            <dt>Avg Focal</dt>
            <dd>{stats.avgFocal} m</dd>
          </div>
          <div>
            <dt>Avg Range</dt>
            <dd>{stats.avgRange > 0 ? `${stats.avgRange} NM` : 'Unlit'}</dd>
          </div>
        </dl>
      </header>

      <section className="section-block">
        <BeaconMap
          lighthouses={mapItems}
          focusLighthouse={kind === 'country' && sortedItems.length === 1 ? sortedItems[0] : undefined}
          defaultZoom
          height={380}
        />
      </section>

      <section className="lh-grid">
        {sortedItems.map((l) => (
          <LighthouseCard key={l.id} lighthouse={l} />
        ))}
      </section>

      <ResponsiveTable
        caption={`${title} lighthouses sorted by structural tower height`}
        headers={['Lighthouse', 'Country', 'Architecture', 'Lens', 'Flash Pattern', 'Tower', 'Focal', 'Range']}
        rows={sortedItems.map((l) => ({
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

      <article className="editorial-card">
        <h2>Engineering &amp; Regional Overview</h2>
        {paragraphs.map((p, idx) => (
          <p key={idx}>{p}</p>
        ))}
      </article>

      <FaqAccordion items={faqs} />

      {peers.length > 0 && (
        <section className="section-block">
          <h2>Explore Related {kind === 'country' ? 'Countries in Region' : 'Categories'}</h2>
          <div className="pill-rail">
            {peers.map((p) => (
              <Link key={p.id} to={p.href} className="pill-tag link-pill">
                {p.name}
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function NotFound({ label, id }: { label: string; id?: string }) {
  return (
    <div className="container page-flow">
      <div className="not-found">
        <h1>Category Not Found</h1>
        <p className="muted">No {label} matched “{id}” in Lighthouses Index.</p>
        <Link to="/lighthouses/" className="btn-primary">
          Browse All Lighthouses
        </Link>
      </div>
    </div>
  );
}
