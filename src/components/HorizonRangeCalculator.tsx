import { useId, useState, type CSSProperties } from 'react';
import { calculateHorizonRange } from '../data/db';

const OBSERVER_PRESETS = [
  { label: 'Beach', heightM: 2, note: 'Shoreline eye level' },
  { label: 'Yacht', heightM: 4, note: 'Cockpit / deck' },
  { label: 'Trawler', heightM: 8, note: 'Small bridge' },
  { label: 'Freighter', heightM: 18, note: 'Ship bridge' },
  { label: 'Cruise Wing', heightM: 35, note: 'Upper bridge wing' },
] as const;

const MIN_FOCAL_M = 5;
const MAX_FOCAL_M = 180;
const MIN_OBS_M = 2;
const MAX_OBS_M = 35;

interface Props {
  initialFocalHeightM?: number;
  lighthouseName?: string;
  nominalRangeNm?: number;
}

export function HorizonRangeCalculator({
  initialFocalHeightM = 49,
  lighthouseName,
  nominalRangeNm,
}: Props) {
  const uid = useId();
  const clampedInit = Math.min(MAX_FOCAL_M, Math.max(MIN_FOCAL_M, Math.round(initialFocalHeightM)));
  const [unit, setUnit] = useState<'metric' | 'imperial'>('metric');
  const [focalM, setFocalM] = useState<number>(clampedInit);
  const [observerM, setObserverM] = useState<number>(10);

  const range = calculateHorizonRange(focalM, observerM);

  const focalPct = ((focalM - MIN_FOCAL_M) / (MAX_FOCAL_M - MIN_FOCAL_M)) * 100;
  const obsPct = ((observerM - MIN_OBS_M) / (MAX_OBS_M - MIN_OBS_M)) * 100;

  const fmtElev = (m: number) =>
    unit === 'metric' ? `${m} m` : `${Math.round(m * 3.28084)} ft`;

  const fmtDist = (nm: number, km: number, mi: number) =>
    unit === 'metric' ? `${nm} NM (${km} km)` : `${nm} NM (${mi} mi)`;

  // Diagram geometry across curved sea arc
  const horizonShare = range.totalNm > 0 ? range.lightHorizonNm / range.totalNm : 0.7;
  const tangentX = Math.max(180, Math.min(460, Math.round(80 + horizonShare * 480)));
  const lightTopY = Math.round(92 - (focalM / MAX_FOCAL_M) * 58);
  const obsTopY = Math.round(96 - (observerM / MAX_OBS_M) * 38);

  const limitingNote =
    nominalRangeNm && nominalRangeNm > 0
      ? nominalRangeNm < range.totalNm
        ? `At this eye height, lamp brightness (${nominalRangeNm} NM nominal range) limits visibility before Earth’s curvature (${range.totalNm} NM).`
        : `Clear-air lamp power (${nominalRangeNm} NM nominal range) exceeds Earth’s curvature here—you will spot the loom or top flash right at the ${range.totalNm} NM horizon.`
      : null;

  return (
    <section className="comparer-card" aria-labelledby={`${uid}-heading`}>
      <div className="comparer-head">
        <div className="horizon-head-row">
          <div>
            <p className="eyebrow">Optical Horizon Tool</p>
            <h2 id={`${uid}-heading`}>Geographic Horizon-Range Calculator</h2>
            <p className="muted">
              Estimate the distance at which {lighthouseName ? `${lighthouseName}’s beam` : 'a lighthouse lantern'} dips
              below Earth’s curved horizon using the standard maritime formula{' '}
              <code>D = 2.08 &times; (&radic;h<sub>focal</sub> + &radic;h<sub>obs</sub>)</code>.
            </p>
          </div>
          <div className="mode-switcher" role="group" aria-label="Unit system">
            <button
              type="button"
              className={`tab-btn${unit === 'metric' ? ' active' : ''}`}
              onClick={() => setUnit('metric')}
            >
              Metric
            </button>
            <button
              type="button"
              className={`tab-btn${unit === 'imperial' ? ' active' : ''}`}
              onClick={() => setUnit('imperial')}
            >
              Imperial
            </button>
          </div>
        </div>
      </div>

      <div className="horizon-summary-bar">
        <div>
          <span className="eyebrow">Total Geographic Range</span>
          <strong className="horizon-big-val amber-text">
            {fmtDist(range.totalNm, range.totalKm, range.totalMi)}
          </strong>
        </div>
        <div>
          <span className="eyebrow">Light Dip Distance</span>
          <strong className="horizon-big-val">{range.lightHorizonNm} NM</strong>
          <small className="muted"> from {fmtElev(focalM)} focal</small>
        </div>
        <div>
          <span className="eyebrow">Observer Dip Distance</span>
          <strong className="horizon-big-val">{range.observerHorizonNm} NM</strong>
          <small className="muted"> from {fmtElev(observerM)} eye</small>
        </div>
      </div>

      <div className="horizon-sliders">
        <div className="slider-group">
          <label htmlFor={`${uid}-focal`} className="slider-label">
            <span>
              Lighthouse Focal Height{' '}
              {lighthouseName && focalM !== clampedInit && (
                <button
                  type="button"
                  className="inline-reset-btn"
                  onClick={() => setFocalM(clampedInit)}
                >
                  Reset to {fmtElev(clampedInit)}
                </button>
              )}
            </span>
            <span className="mono">{fmtElev(focalM)}</span>
          </label>
          <input
            id={`${uid}-focal`}
            type="range"
            min={MIN_FOCAL_M}
            max={MAX_FOCAL_M}
            step={1}
            value={focalM}
            style={{ '--progress': `${focalPct.toFixed(1)}%` } as CSSProperties}
            onChange={(e) => setFocalM(Number(e.target.value))}
            className="range-slider"
          />
          <div className="range-ticks muted mono" aria-hidden="true">
            <span>{fmtElev(MIN_FOCAL_M)}</span>
            <span>{fmtElev(60)}</span>
            <span>{fmtElev(120)}</span>
            <span>{fmtElev(MAX_FOCAL_M)}</span>
          </div>
        </div>

        <div className="slider-group">
          <label htmlFor={`${uid}-obs`} className="slider-label">
            <span>Observer Eye Height</span>
            <span className="mono">{fmtElev(observerM)}</span>
          </label>
          <input
            id={`${uid}-obs`}
            type="range"
            min={MIN_OBS_M}
            max={MAX_OBS_M}
            step={1}
            value={observerM}
            style={{ '--progress': `${obsPct.toFixed(1)}%` } as CSSProperties}
            onChange={(e) => setObserverM(Number(e.target.value))}
            className="range-slider"
          />
          <div className="range-ticks muted mono" aria-hidden="true">
            <span>{fmtElev(MIN_OBS_M)}</span>
            <span>{fmtElev(12)}</span>
            <span>{fmtElev(24)}</span>
            <span>{fmtElev(MAX_OBS_M)}</span>
          </div>
        </div>
      </div>

      <div className="preset-grid" role="group" aria-label="Observer height presets">
        {OBSERVER_PRESETS.map((preset) => {
          const calc = calculateHorizonRange(focalM, preset.heightM);
          return (
            <button
              key={preset.label}
              type="button"
              className={`preset-card${observerM === preset.heightM ? ' active' : ''}`}
              onClick={() => setObserverM(preset.heightM)}
            >
              <span className="preset-label">{preset.label}</span>
              <strong className="mono preset-time">{calc.totalNm} NM</strong>
              <span className="muted preset-note">
                {fmtElev(preset.heightM)} &middot; {preset.note}
              </span>
            </button>
          );
        })}
      </div>

      <div className="horizon-diagram-box">
        <svg
          viewBox="0 0 640 165"
          className="horizon-svg"
          role="img"
          aria-label={`Line of sight arc showing ${range.lightHorizonNm} nautical miles from light to horizon plus ${range.observerHorizonNm} nautical miles from horizon to observer`}
        >
          <defs>
            <linearGradient id={`${uid}-beam`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#fcd34d" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.06" />
            </linearGradient>
          </defs>
          {/* Curved sea surface */}
          <path d="M20,152 Q320,86 620,152 L620,165 L20,165 Z" fill="#101827" stroke="rgba(148,163,184,0.32)" strokeWidth="1.2" />
          {/* Sightlines */}
          <polygon points={`80,${lightTopY} ${tangentX},119 80,${lightTopY + 12}`} fill={`url(#${uid}-beam)`} />
          <line x1="80" y1={lightTopY} x2={tangentX} y2="119" stroke="#fcd34d" strokeWidth="1.8" strokeDasharray="5 4" />
          <line x1={tangentX} y1="119" x2="560" y2={obsTopY} stroke="#e2e8f0" strokeWidth="1.5" strokeDasharray="4 4" />
          {/* Tower */}
          <path d={`M72,140 L88,140 L84,${lightTopY} L76,${lightTopY} Z`} fill="#e2e8f0" />
          <circle cx="80" cy={lightTopY} r="4.5" fill="#fcd34d" />
          {/* Horizon point */}
          <circle cx={tangentX} cy="119" r="3.5" fill="#f59e0b" />
          <text x={tangentX} y="109" textAnchor="middle" className="horizon-svg-label amber-fill">
            Horizon
          </text>
          {/* Observer ship */}
          <path d={`M544,140 L576,140 L570,130 L550,130 Z`} fill="#94a3b8" />
          <line x1="560" y1="130" x2="560" y2={obsTopY} stroke="#e2e8f0" strokeWidth="2" />
          <circle cx="560" cy={obsTopY} r="3" fill="#e2e8f0" />
          {/* Labels */}
          <text x="80" y="156" textAnchor="middle" className="horizon-svg-label">
            Focal {fmtElev(focalM)}
          </text>
          <text x="560" y="156" textAnchor="middle" className="horizon-svg-label">
            Eye {fmtElev(observerM)}
          </text>
          <text x={(80 + tangentX) / 2} y="68" textAnchor="middle" className="horizon-svg-val">
            {range.lightHorizonNm} NM
          </text>
          <text x={(tangentX + 560) / 2} y="74" textAnchor="middle" className="horizon-svg-val chalk-fill">
            {range.observerHorizonNm} NM
          </text>
        </svg>
        {limitingNote && <p className="horizon-limit-note">{limitingNote}</p>}
        <p className="muted horizon-refraction-note">
          Assumes standard atmospheric refraction (<code>k &approx; 1.08</code>, coastal constant <code>2.08</code>).
          Heavy rain, marine fog, or dust reduces actual luminous visibility sharply below the clear-air geometric
          horizon; conversely, strong temperature inversions can temporarily bend light beyond it (ducting).
        </p>
      </div>
    </section>
  );
}
