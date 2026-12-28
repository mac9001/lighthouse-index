import { Link } from 'react-router-dom';
import { architecturesMap, formatHeightShort, formatRangeShort, lensClassesMap } from '../data/db';
import { getLighthouseMedia } from '../lib/media';
import type { Lighthouse } from '../types';
import { BeaconFlashIndicator } from './BeaconFlashIndicator';

interface Props {
  lighthouse: Lighthouse;
  showMetricBadge?: string;
}

export function LighthouseCard({ lighthouse, showMetricBadge }: Props) {
  const arch = architecturesMap.get(lighthouse.architecture_id);
  const lens = lensClassesMap.get(lighthouse.lens_class_id);
  const media = getLighthouseMedia(lighthouse.id);
  const isUnesco = lighthouse.unesco;
  const isActive = lighthouse.status_id === 'active-automated' || lighthouse.status_id === 'active-heritage';

  return (
    <Link to={`/lighthouses/${lighthouse.id}/`} className="lh-card">
      {media && (
        <div className="lh-card-media">
          <img
            src={media.image640}
            alt={`${lighthouse.name} in ${lighthouse.country_name}`}
            loading="lazy"
            decoding="async"
          />
        </div>
      )}
      <div className="card-top">
        <span className="rank-badge">#{lighthouse.rank}</span>
        <span className={`status-pill ${isUnesco ? 'pill-unesco' : isActive ? 'pill-active' : 'pill-historic'}`}>
          {showMetricBadge ?? (isUnesco ? 'UNESCO' : isActive ? 'Active' : 'Historic')}
        </span>
      </div>
      <div className="card-body">
        <h3 className="card-title">{lighthouse.name}</h3>
        <p className="card-location">
          {lighthouse.locality} &middot; {lighthouse.country_name}
        </p>
        <p className="card-subtitle">
          {arch?.name ?? lighthouse.architecture_id} &middot; {lens?.name ?? lighthouse.lens_class_id}
        </p>
      </div>
      <BeaconFlashIndicator
        characteristic={lighthouse.light_characteristic}
        periodS={lighthouse.flash_period_s}
        flashColor={lighthouse.flash_color}
        variant="card"
      />
      <dl className="card-metrics">
        <div>
          <dt>Tower</dt>
          <dd>{formatHeightShort(lighthouse.tower_height_m)}</dd>
        </div>
        <div>
          <dt>Focal</dt>
          <dd>{formatHeightShort(lighthouse.focal_height_m)}</dd>
        </div>
        <div>
          <dt>Range</dt>
          <dd>{formatRangeShort(lighthouse.range_nm)}</dd>
        </div>
      </dl>
    </Link>
  );
}
