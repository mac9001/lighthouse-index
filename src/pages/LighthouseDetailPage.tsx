import { Link, useParams } from 'react-router-dom';
import { BeaconFlashIndicator } from '../components/BeaconFlashIndicator';
import { BeaconMap } from '../components/BeaconMap';
import { FaqAccordion } from '../components/FaqAccordion';
import { HorizonRangeCalculator } from '../components/HorizonRangeCalculator';
import { ResponsiveTable } from '../components/ResponsiveTable';
import {
  architecturesMap,
  dataset,
  erasMap,
  formatCoords,
  formatHeight,
  formatHeightShort,
  formatRange,
  formatRangeShort,
  getCrosslinkSiteLabel,
  getCrosslinkUrl,
  getLighthouseStandings,
  lensClassesMap,
  lighthousesMap,
  regionsMap,
  statusesMap,
} from '../data/db';
import { buildLighthouseEditorial, buildLighthouseFaqs } from '../data/prose';
import { getLighthouseMedia } from '../lib/media';

export function LighthouseDetailPage() {
  const { id } = useParams();
  const lh = id ? lighthousesMap.get(id) : undefined;

  if (!lh) {
    return (
      <div className="container page-flow">
        <div className="not-found">
          <h1>Lighthouse Not Found</h1>
          <p className="muted">We could not locate a lighthouse matching “{id}” in the atlas.</p>
          <Link to="/lighthouses/" className="btn-primary">
            Return to All Lighthouses
          </Link>
        </div>
      </div>
    );
  }

  const region = regionsMap.get(lh.region_id);
  const arch = architecturesMap.get(lh.architecture_id);
  const lens = lensClassesMap.get(lh.lens_class_id);
  const era = erasMap.get(lh.era_id);
  const status = statusesMap.get(lh.status_id);
  const standings = getLighthouseStandings(lh);
  const editorial = buildLighthouseEditorial(lh);
  const faqs = buildLighthouseFaqs(lh);
  const media = getLighthouseMedia(lh.id);

  const regionalPeers = dataset.lighthouses.filter((l) => l.region_id === lh.region_id);
  const archPeers = dataset.lighthouses
    .filter((l) => l.architecture_id === lh.architecture_id && l.id !== lh.id)
    .sort((a, b) => Math.abs(a.tower_height_m - lh.tower_height_m) - Math.abs(b.tower_height_m - lh.tower_height_m))
    .slice(0, 6);

  return (
    <div className="container page-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Lighthouses Index</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/regions/${lh.region_id}/`}>{region?.name ?? lh.region_name}</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/countries/${lh.country_id}/`}>{lh.country_name}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{lh.name}</span>
      </nav>

      <section className="detail-hero">
        <div className="detail-badge-panel">
          <span className="detail-rank">#{lh.rank}</span>
          {media ? (
            <img
              src={media.image640}
              alt={`${lh.name} coastal lighthouse`}
              className="detail-media-img"
              loading="eager"
              decoding="async"
            />
          ) : (
            <svg viewBox="0 0 64 64" width="76" height="76" aria-hidden="true">
              <rect width="64" height="64" rx="14" fill="#0c0f16" stroke="#334155" strokeWidth="1.2" />
              <path d="M2 18L32 21L2 28Z" fill="#fcd34d" fillOpacity="0.24" />
              <path d="M62 18L32 21L62 28Z" fill="#fcd34d" fillOpacity="0.24" />
              <path d="M22 54H42L38 25H26L22 54Z" fill="#e2e8f0" />
              <path d="M24.2 39H39.8L38.9 32.5H25.1L24.2 39Z" fill="#f59e0b" />
              <path d="M22.8 49H41.2L40.4 43.5H23.6L22.8 49Z" fill="#141923" />
              <rect x="25" y="22.5" width="14" height="3.2" rx="1" fill="#94a3b8" />
              <rect x="27" y="15.5" width="10" height="7" rx="1" fill="#fcd34d" />
              <path d="M25.5 15.5L32 9.5L38.5 15.5H25.5Z" fill="#f59e0b" />
              <circle cx="32" cy="19" r="2.2" fill="#fffbeb" />
            </svg>
          )}
          <span className="pill-tag mono">{lh.light_characteristic}</span>
          {lh.unesco && <span className="status-pill pill-unesco">UNESCO Site</span>}
        </div>

        <div className="detail-main">
          <p className="eyebrow">
            {lh.locality}, {lh.country_name}
          </p>
          <h1>{lh.name}</h1>
          <div className="detail-pills">
            <Link to={`/architectures/${lh.architecture_id}/`} className="pill-tag link-pill">
              {arch?.name ?? lh.architecture_id}
            </Link>
            <Link to={`/lenses/${lh.lens_class_id}/`} className="pill-tag link-pill">
              {lens?.name ?? lh.lens_class_id}
            </Link>
            <Link to={`/eras/${lh.era_id}/`} className="pill-tag link-pill">
              {era?.name ?? lh.era_id}
            </Link>
            <Link to={`/statuses/${lh.status_id}/`} className="pill-tag link-pill">
              {status?.name ?? lh.status_id}
            </Link>
          </div>
          <p className="detail-lead">{lh.summary}</p>
          <dl className="spec-grid">
            <div>
              <dt>Built / Era</dt>
              <dd>{lh.built_display}</dd>
            </div>
            <div>
              <dt>Automated / Retired</dt>
              <dd className="mono">{lh.automated_year ?? 'N/A'}</dd>
            </div>
            <div>
              <dt>Tower Height</dt>
              <dd className="mono">{formatHeight(lh.tower_height_m)}</dd>
            </div>
            <div>
              <dt>Focal Plane</dt>
              <dd className="mono">{formatHeight(lh.focal_height_m)}</dd>
            </div>
            <div>
              <dt>Nominal Range</dt>
              <dd className="mono">{formatRange(lh.range_nm)}</dd>
            </div>
            <div>
              <dt>Coordinates</dt>
              <dd className="mono">{formatCoords(lh.lat, lh.lon)}</dd>
            </div>
            <div>
              <dt>Reference</dt>
              <dd>
                <a
                  href={`https://en.wikipedia.org/wiki/${encodeURIComponent(lh.wikipedia_slug)}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Wikipedia &nearr;
                </a>
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <BeaconFlashIndicator
        characteristic={lh.light_characteristic}
        periodS={lh.flash_period_s}
        flashColor={lh.flash_color}
        variant="detail"
        label={`${lh.name} — Live IALA Beacon Simulation`}
      />

      <section className="standings-grid" aria-label="Global rankings">
        <Link to="/lists/tallest-lighthouses/" className="standing-tile">
          <span>Tower Height Rank</span>
          <strong>#{standings.towerHeightRank}</strong>
          <small>{formatHeightShort(lh.tower_height_m)} structure</small>
        </Link>
        <Link to="/lists/great-lakes-pacific/" className="standing-tile">
          <span>Focal Plane Rank</span>
          <strong>#{standings.focalHeightRank}</strong>
          <small>{formatHeightShort(lh.focal_height_m)} above water</small>
        </Link>
        <Link to="/lists/longest-range/" className="standing-tile">
          <span>Luminous Range Rank</span>
          <strong>#{standings.rangeRank}</strong>
          <small>{formatRangeShort(lh.range_nm)}</small>
        </Link>
        <Link to="/lists/oldest-surviving/" className="standing-tile">
          <span>Foundation Rank</span>
          <strong>#{standings.ageRank}</strong>
          <small>oldest to newest</small>
        </Link>
        <Link to={`/regions/${lh.region_id}/`} className="standing-tile">
          <span>Regional Rank</span>
          <strong>
            #{standings.regionRank}/{standings.regionTotal}
          </strong>
          <small>{region?.name}</small>
        </Link>
        <Link to={`/architectures/${lh.architecture_id}/`} className="standing-tile">
          <span>Type Rank</span>
          <strong>
            #{standings.archRank}/{standings.archTotal}
          </strong>
          <small>{arch?.name}</small>
        </Link>
      </section>

      <HorizonRangeCalculator
        initialFocalHeightM={lh.focal_height_m}
        lighthouseName={lh.name}
        nominalRangeNm={lh.range_nm}
      />

      <section className="section-block">
        <div className="section-head">
          <div>
            <p className="eyebrow">Geographic Position</p>
            <h2>Location &amp; Regional Beacons</h2>
          </div>
          <Link to="/compare/">Compare with another lighthouse &rarr;</Link>
        </div>
        <BeaconMap lighthouses={regionalPeers} focusLighthouse={lh} defaultZoom showLocalityStrip />
      </section>

      <article className="editorial-card">
        <p className="eyebrow">Engineering &amp; Maritime Dossier</p>
        <h2>Architecture, Optics &amp; Coastal History</h2>
        <p>{lh.architecture_note}</p>
        <p>{lh.history_note}</p>
        <p>{editorial.opticalSummary}</p>
        <h3>{editorial.labels.architecture} Design</h3>
        <p>{editorial.archGuide.overview}</p>
        <p>{editorial.archGuide.engineering}</p>
        <p>{editorial.archGuide.tradeoff}</p>
        <h3>Optic Class: {editorial.labels.lens}</h3>
        <p>{editorial.lensGuide}</p>
        <h3>{editorial.labels.era} Context</h3>
        <p>{editorial.eraGuide}</p>
        <h3>Operational Status: {editorial.labels.status}</h3>
        <p>{editorial.statusGuide}</p>
        <h3>Regional Maritime Setting: {editorial.labels.region}</h3>
        <p>{editorial.regionGuide.overview}</p>
        <p>{editorial.regionGuide.geography}</p>
      </article>

      {archPeers.length > 0 && (
        <section className="section-block">
          <div className="section-head">
            <div>
              <p className="eyebrow">Comparative Peers</p>
              <h2>Other {arch?.name ?? lh.architecture_id} Lighthouses</h2>
            </div>
            <Link to={`/architectures/${lh.architecture_id}/`}>View all in class &rarr;</Link>
          </div>
          <ResponsiveTable
            caption={`Peer comparison of ${arch?.name ?? lh.architecture_id} beacons`}
            headers={['Lighthouse', 'Country', 'Lens', 'Flash Pattern', 'Tower', 'Focal', 'Range']}
            rows={archPeers.map((p) => ({
              key: p.id,
              header: <Link to={`/lighthouses/${p.id}/`}>{p.name}</Link>,
              numericIndices: [4, 5, 6],
              cells: [
                <Link key="country" to={`/countries/${p.country_id}/`}>{p.country_name}</Link>,
                lensClassesMap.get(p.lens_class_id)?.name ?? p.lens_class_id,
                <BeaconFlashIndicator
                  key="flash"
                  characteristic={p.light_characteristic}
                  periodS={p.flash_period_s}
                  flashColor={p.flash_color}
                  variant="card"
                />,
                <span key="tw" className="mono">{formatHeightShort(p.tower_height_m)}</span>,
                <span key="fc" className="mono">{formatHeightShort(p.focal_height_m)}</span>,
                <span key="rg" className="mono">{formatRangeShort(p.range_nm)}</span>,
              ],
            }))}
          />
        </section>
      )}

      {lh.crosslinks.length > 0 && (
        <section className="section-block">
          <p className="eyebrow">Network Connections</p>
          <h2>Related Entries Across mainindex.fun</h2>
          <div className="cross-grid">
            {lh.crosslinks.map((x) => (
              <a
                key={`${x.target_site}-${x.target_slug}`}
                href={getCrosslinkUrl(x.target_site, x.target_slug)}
                target="_blank"
                rel="noreferrer"
                className="cross-card"
              >
                <span className="pill-tag">{getCrosslinkSiteLabel(x.target_site)}</span>
                <h3>{x.target_name} &nearr;</h3>
                <p className="muted">{x.relation_note}</p>
              </a>
            ))}
          </div>
        </section>
      )}

      <FaqAccordion heading={`${lh.name} — Frequently Asked Questions`} items={faqs} />
    </div>
  );
}
