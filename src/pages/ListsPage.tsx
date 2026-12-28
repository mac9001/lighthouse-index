import { Link, useParams } from 'react-router-dom';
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
  LIST_DEFS,
  listsMap,
} from '../data/db';
import { buildListEditorial, HOME_FAQS } from '../data/prose';

export function ListsPage() {
  const { id } = useParams();

  if (!id) {
    return (
      <div className="container page-flow">
        <header className="group-header">
          <p className="eyebrow">Curated Rankings &middot; 8 Collections</p>
          <h1>Top 10 Lighthouse Lists</h1>
          <p className="hero-lead">
            Explore eight thematic Top 10 rankings derived directly from the normalized Lighthouses Index database—from
            the world’s tallest light towers and farthest-shining optics to storm-lashed offshore rock beacons,
            Hyperradiant Fresnel icons, and North America’s coastal giants.
          </p>
        </header>

        <section className="taxonomy-grid">
          {LIST_DEFS.map((list) => {
            const top = list.filterSort(dataset.lighthouses)[0];
            return (
              <Link key={list.id} to={`/lists/${list.id}/`} className="taxonomy-tile">
                <span className="eyebrow">{list.eyebrow}</span>
                <h2>{list.title}</h2>
                <p className="muted">{list.description}</p>
                {top && (
                  <p className="tile-leader">
                    #1: <strong>{top.name}</strong> ({list.getMetric(top)})
                  </p>
                )}
              </Link>
            );
          })}
        </section>

        <article className="editorial-card">
          <h2>Why Rank Lighthouses Across Multiple Dimensions?</h2>
          <p>
            No single measurement captures maritime greatness. Structural height spotlights towering concrete harbor
            spires such as Jeddah Light and historic brick giants like Cape Hatteras; luminous range honors optical
            engineering feats like Cape Point’s megacandela lens and Ushant’s hyperradiant beacons; and foundation age
            traces an unbroken engineering lineage back to Roman A Coruña and Ireland’s medieval Hook Head.
          </p>
          <p>
            Pairing eight curated Top 10 views lets historians, sailors, and travelers examine how geology, fog,
            shipwreck disasters, and changing lens technology shaped every coastline. Choose any collection above for
            live flash cards, metric tables, and analytical essays—or jump to the{' '}
            <Link to="/compare/">Lighthouse Comparer</Link> to inspect two towers side by side.
          </p>
        </article>

        <FaqAccordion items={HOME_FAQS} />
      </div>
    );
  }

  const list = listsMap.get(id);
  if (!list) {
    return (
      <div className="container page-flow">
        <div className="not-found">
          <h1>List Not Found</h1>
          <p className="muted">We could not find a curated ranking called “{id}”.</p>
          <Link to="/lists/" className="btn-primary">
            View All Top 10 Lists
          </Link>
        </div>
      </div>
    );
  }

  const items = list.filterSort(dataset.lighthouses);
  const editorial = buildListEditorial(list, items);

  return (
    <div className="container page-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Lighthouses Index</Link>
        <span aria-hidden="true">/</span>
        <Link to="/lists/">Top 10 Lists</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{list.shortTitle}</span>
      </nav>

      <header className="group-header">
        <p className="eyebrow">{list.eyebrow}</p>
        <h1>{list.title}</h1>
        <p className="hero-lead">{list.description}</p>
      </header>

      <section className="lh-grid">
        {items.map((l, idx) => (
          <LighthouseCard
            key={l.id}
            lighthouse={l}
            showMetricBadge={`#${idx + 1} · ${list.getMetric(l)}`}
          />
        ))}
      </section>

      <ResponsiveTable
        caption={`${list.title} — ranked metric breakdown`}
        headers={['Lighthouse', 'Country', 'Architecture', 'Lens', list.metricLabel, 'Flash Pattern', 'Tower', 'Range']}
        rows={items.map((l) => ({
          key: l.id,
          header: <Link to={`/lighthouses/${l.id}/`}>{l.name}</Link>,
          numericIndices: [4, 6, 7],
          cells: [
            <Link key="country" to={`/countries/${l.country_id}/`}>{l.country_name}</Link>,
            architecturesMap.get(l.architecture_id)?.name ?? l.architecture_id,
            lensClassesMap.get(l.lens_class_id)?.name ?? l.lens_class_id,
            <span key="metric" className="mono amber-text">{list.getMetric(l)}</span>,
            <BeaconFlashIndicator
              key="flash"
              characteristic={l.light_characteristic}
              periodS={l.flash_period_s}
              flashColor={l.flash_color}
              variant="card"
            />,
            <span key="tw" className="mono">{formatHeightShort(l.tower_height_m)}</span>,
            <span key="rg" className="mono">{formatRangeShort(l.range_nm)}</span>,
          ],
        }))}
      />

      <article className="editorial-card">
        <h2>Analysis &amp; Maritime Perspective</h2>
        {editorial.paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </article>

      <FaqAccordion items={editorial.faqs} />

      <section className="section-block">
        <h2>Explore Other Top 10 Lists</h2>
        <div className="pill-rail">
          {LIST_DEFS.filter((l) => l.id !== list.id).map((l) => (
            <Link key={l.id} to={`/lists/${l.id}/`} className="pill-tag link-pill">
              {l.shortTitle}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
