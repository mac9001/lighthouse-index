import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  architecturesMap,
  dataset,
  erasMap,
  formatHeight,
  formatRange,
  lensClassesMap,
  lighthousesMap,
  statusesMap,
} from '../data/db';
import { BeaconFlashIndicator } from './BeaconFlashIndicator';

interface Props {
  initialLeftId?: string;
  initialRightId?: string;
}

export function LighthouseComparer({
  initialLeftId = 'cape-hatteras-lighthouse',
  initialRightId = 'fastnet-lighthouse',
}: Props) {
  const uid = useId();
  const [leftId, setLeftId] = useState(
    lighthousesMap.has(initialLeftId) ? initialLeftId : dataset.lighthouses[0].id
  );
  const [rightId, setRightId] = useState(
    lighthousesMap.has(initialRightId) ? initialRightId : dataset.lighthouses[1].id
  );
  const [syncPlaying, setSyncPlaying] = useState(true);
  const [syncEpoch, setSyncEpoch] = useState(0);

  const left = lighthousesMap.get(leftId) ?? dataset.lighthouses[0];
  const right = lighthousesMap.get(rightId) ?? dataset.lighthouses[1];

  const sorted = [...dataset.lighthouses].sort((a, b) => a.name.localeCompare(b.name));
  const maxHeight = Math.max(left.tower_height_m, right.tower_height_m, left.focal_height_m, right.focal_height_m, 20);
  const maxRange = Math.max(left.range_nm, right.range_nm, 34);

  const presets = [
    ['cape-hatteras-lighthouse', 'fastnet-lighthouse', 'Hatteras vs. Fastnet'],
    ['jeddah-light', 'lanterna-di-genova', 'Jeddah vs. Genoa'],
    ['phare-de-creach', 'cape-point-lighthouse', 'Créac’h vs. Cape Point'],
    ['eddystone-lighthouse', 'ar-men-lighthouse', 'Eddystone vs. Ar-Men'],
    ['split-rock-lighthouse', 'cape-disappointment-lighthouse', 'Split Rock vs. Disappointment'],
  ];

  const renderSilhouette = (
    x: number,
    towerM: number,
    focalM: number,
    color: string,
    stroke: string,
    name: string
  ) => {
    const baseLine = 216;
    const scaleH = 172;
    const towerH = Math.max(12, (towerM / maxHeight) * scaleH);
    const focalY = baseLine - Math.max(12, (focalM / maxHeight) * scaleH);
    const topY = baseLine - towerH;
    const cliffH = Math.max(0, baseLine - towerH - focalY);
    const towerTop = cliffH > 0 ? focalY : topY;
    const towerBot = cliffH > 0 ? focalY + towerH : baseLine;
    return (
      <g>
        {cliffH > 4 && (
          <path
            d={`M${x - 62},${baseLine} L${x - 42},${towerBot} L${x + 42},${towerBot} L${x + 62},${baseLine} Z`}
            fill="rgba(148,163,184,0.16)"
            stroke="rgba(148,163,184,0.35)"
            strokeWidth="1"
          />
        )}
        <path
          d={`M${x - 22},${Math.min(baseLine, towerBot)} L${x + 22},${Math.min(baseLine, towerBot)} L${x + 12},${towerTop} L${x - 12},${towerTop} Z`}
          fill={color}
          stroke={stroke}
          strokeWidth="1.5"
        />
        <rect x={x - 10} y={towerTop - 8} width="20" height="8" rx="1.5" fill={stroke} />
        <circle cx={x} cy={focalY} r="4" fill="#fffbeb" />
        <text x={x} y={Math.min(towerTop, focalY) - 16} textAnchor="middle" className="cmp-val">
          {towerM} m tower
        </text>
        <text x={x} y={baseLine + 20} textAnchor="middle" className="cmp-label">
          {name.slice(0, 26)}
        </text>
        <text x={x} y={baseLine + 35} textAnchor="middle" className="cmp-sub">
          Focal: {focalM} m
        </text>
      </g>
    );
  };

  return (
    <div className="comparer-card">
      <div className="comparer-head">
        <div>
          <p className="eyebrow">Side-by-Side Comparison</p>
          <h2>Lighthouse Comparer</h2>
          <p className="muted">
            Select any two coastal beacons to compare true-scale tower and focal elevations, luminous range, Fresnel
            optic class, and synchronized live IALA flash patterns.
          </p>
        </div>
        <div className="pill-rail" aria-label="Comparison presets">
          {presets.map(([a, b, label]) => (
            <button
              key={label}
              type="button"
              className={`filter-pill${leftId === a && rightId === b ? ' active' : ''}`}
              onClick={() => {
                setLeftId(a);
                setRightId(b);
                setSyncEpoch((n) => n + 1);
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="comparer-pickers">
        <div className="picker-field">
          <label htmlFor={`${uid}-left`}>Lighthouse A</label>
          <select
            id={`${uid}-left`}
            className="select-input"
            value={leftId}
            onChange={(e) => {
              setLeftId(e.target.value);
              setSyncEpoch((n) => n + 1);
            }}
          >
            {sorted.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name} ({l.country_name})
              </option>
            ))}
          </select>
        </div>
        <div className="picker-field">
          <label htmlFor={`${uid}-right`}>Lighthouse B</label>
          <select
            id={`${uid}-right`}
            className="select-input"
            value={rightId}
            onChange={(e) => {
              setRightId(e.target.value);
              setSyncEpoch((n) => n + 1);
            }}
          >
            {sorted.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name} ({l.country_name})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="comparer-summary-grid">
        <article className="cmp-entity cmp-a">
          <div className="card-top">
            <span className="rank-badge">#{left.rank}</span>
            <span className="pill-tag mono">{left.light_characteristic}</span>
          </div>
          <h3>
            <Link to={`/lighthouses/${left.id}/`}>{left.name}</Link>
          </h3>
          <p className="muted">
            {left.locality}, {left.country_name}
          </p>
          <p className="cmp-big-score mono amber-text">{left.tower_height_m} m</p>
          <dl className="cmp-specs">
            <div><dt>Focal Plane</dt><dd>{formatHeight(left.focal_height_m)}</dd></div>
            <div><dt>Range</dt><dd>{formatRange(left.range_nm)}</dd></div>
            <div><dt>Architecture</dt><dd>{architecturesMap.get(left.architecture_id)?.name}</dd></div>
            <div><dt>Lens Class</dt><dd>{lensClassesMap.get(left.lens_class_id)?.name}</dd></div>
            <div><dt>Built</dt><dd>{left.built_display}</dd></div>
            <div><dt>Era</dt><dd>{erasMap.get(left.era_id)?.name}</dd></div>
            <div><dt>Status</dt><dd>{statusesMap.get(left.status_id)?.name}</dd></div>
            <div><dt>UNESCO</dt><dd>{left.unesco ? 'Yes' : 'No'}</dd></div>
          </dl>
        </article>

        <article className="cmp-entity cmp-b">
          <div className="card-top">
            <span className="rank-badge rank-chalk">#{right.rank}</span>
            <span className="pill-tag mono">{right.light_characteristic}</span>
          </div>
          <h3>
            <Link to={`/lighthouses/${right.id}/`}>{right.name}</Link>
          </h3>
          <p className="muted">
            {right.locality}, {right.country_name}
          </p>
          <p className="cmp-big-score mono chalk-text">{right.tower_height_m} m</p>
          <dl className="cmp-specs">
            <div><dt>Focal Plane</dt><dd>{formatHeight(right.focal_height_m)}</dd></div>
            <div><dt>Range</dt><dd>{formatRange(right.range_nm)}</dd></div>
            <div><dt>Architecture</dt><dd>{architecturesMap.get(right.architecture_id)?.name}</dd></div>
            <div><dt>Lens Class</dt><dd>{lensClassesMap.get(right.lens_class_id)?.name}</dd></div>
            <div><dt>Built</dt><dd>{right.built_display}</dd></div>
            <div><dt>Era</dt><dd>{erasMap.get(right.era_id)?.name}</dd></div>
            <div><dt>Status</dt><dd>{statusesMap.get(right.status_id)?.name}</dd></div>
            <div><dt>UNESCO</dt><dd>{right.unesco ? 'Yes' : 'No'}</dd></div>
          </dl>
        </article>
      </div>

      <section className="cmp-sync-section" aria-label="Synchronized beacon flash comparison">
        <div className="section-head">
          <h3>Synchronized Live Flash Comparison</h3>
          <div className="hero-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setSyncEpoch((n) => n + 1)}
            >
              Restart from 0s
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setSyncPlaying((prev) => !prev)}
            >
              {syncPlaying ? 'Pause' : 'Play'}
            </button>
          </div>
        </div>
        <div className="comparer-summary-grid">
          <BeaconFlashIndicator
            characteristic={left.light_characteristic}
            periodS={left.flash_period_s}
            flashColor={left.flash_color}
            variant="compare"
            label={left.name}
            playing={syncPlaying}
            syncEpoch={syncEpoch}
          />
          <BeaconFlashIndicator
            characteristic={right.light_characteristic}
            periodS={right.flash_period_s}
            flashColor={right.flash_color}
            variant="compare"
            label={right.name}
            playing={syncPlaying}
            syncEpoch={syncEpoch}
          />
        </div>
      </section>

      <section className="cmp-axes" aria-label="Luminous range comparison">
        <h3>Nominal Luminous Range (NM)</h3>
        <div className="cmp-axis-row">
          <div className="cmp-axis-meta">
            <span className="mono amber-text">{left.range_nm > 0 ? `${left.range_nm} NM` : 'Unlit'}</span>
            <strong>Optical Reach</strong>
            <span className="mono chalk-text">{right.range_nm > 0 ? `${right.range_nm} NM` : 'Unlit'}</span>
          </div>
          <div className="cmp-axis-bars">
            <progress className="beacon-progress progress-amber" max={maxRange} value={left.range_nm}>
              {left.name}: {left.range_nm} NM
            </progress>
            <progress className="beacon-progress progress-chalk" max={maxRange} value={right.range_nm}>
              {right.name}: {right.range_nm} NM
            </progress>
          </div>
        </div>
      </section>

      <section className="cmp-height-box" aria-label="True-scale tower and focal height silhouette comparison">
        <h3>True-Scale Tower &amp; Focal Elevation Silhouettes</h3>
        <svg
          viewBox="0 0 640 262"
          className="comparer-svg"
          role="img"
          aria-label={`Scale silhouettes comparing ${left.name} (${left.tower_height_m} m tower, ${left.focal_height_m} m focal) and ${right.name} (${right.tower_height_m} m tower, ${right.focal_height_m} m focal)`}
        >
          <line x1="56" y1="216" x2="610" y2="216" stroke="rgba(148,163,184,0.35)" strokeWidth="1" />
          <line x1="56" y1="130" x2="610" y2="130" stroke="rgba(148,163,184,0.14)" strokeDasharray="4 4" />
          <line x1="56" y1="44" x2="610" y2="44" stroke="rgba(148,163,184,0.14)" strokeDasharray="4 4" />
          <text x="48" y="219" textAnchor="end" className="cmp-axis">0 m</text>
          <text x="48" y="133" textAnchor="end" className="cmp-axis">{Math.round(maxHeight / 2)} m</text>
          <text x="48" y="47" textAnchor="end" className="cmp-axis">{Math.round(maxHeight)} m</text>

          {renderSilhouette(210, left.tower_height_m, left.focal_height_m, '#d97706', '#fcd34d', left.name)}
          {renderSilhouette(445, right.tower_height_m, right.focal_height_m, '#64748b', '#e2e8f0', right.name)}
        </svg>
      </section>
    </div>
  );
}
