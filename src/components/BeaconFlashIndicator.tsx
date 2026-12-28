import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties } from 'react';
import {
  buildPhaseGradient,
  buildWaapiKeyframes,
  getPrimaryFlashHex,
  parseLightCharacteristic,
} from '../lib/flashPattern';
import type { FlashColor } from '../types';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

function subscribeReducedMotion(onChange: () => void) {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {};
  const mq = window.matchMedia(REDUCED_MOTION_QUERY);
  mq.addEventListener('change', onChange);
  return () => mq.removeEventListener('change', onChange);
}

function getReducedMotionSnapshot() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function getReducedMotionServerSnapshot() {
  return false;
}

interface Props {
  characteristic: string;
  periodS?: number;
  flashColor?: FlashColor;
  variant?: 'card' | 'detail' | 'compare';
  label?: string;
  /** Controlled play state for synchronized comparison mode */
  playing?: boolean;
  /** Bump to restart animations from t = 0 cleanly */
  syncEpoch?: number;
}

export function BeaconFlashIndicator({
  characteristic,
  periodS = 10,
  flashColor = 'white',
  variant = 'card',
  label,
  playing: controlledPlaying,
  syncEpoch = 0,
}: Props) {
  const pattern = useMemo(
    () => parseLightCharacteristic(characteristic, periodS, flashColor),
    [characteristic, periodS, flashColor]
  );
  const gradient = useMemo(() => buildPhaseGradient(pattern), [pattern]);
  const primaryHex = getPrimaryFlashHex(pattern.color);

  const [localPlaying, setLocalPlaying] = useState(true);
  const prefersReduced = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );
  const [inView, setInView] = useState(variant !== 'card');

  const rootRef = useRef<HTMLDivElement>(null);
  const lampRef = useRef<HTMLSpanElement>(null);
  const glowRef = useRef<HTMLSpanElement>(null);

  const isPlaying = controlledPlaying ?? localPlaying;
  const shouldAnimate = isPlaying && !prefersReduced && inView && pattern.kind !== 'fixed';

  useEffect(() => {
    if (variant !== 'card' || typeof IntersectionObserver === 'undefined') return;
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        setInView(entries.some((entry) => entry.isIntersecting));
      },
      { rootMargin: '80px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [variant]);

  useEffect(() => {
    const lamp = lampRef.current;
    if (!lamp || typeof lamp.animate !== 'function') return;

    if (!shouldAnimate) {
      lamp.style.backgroundColor = primaryHex;
      lamp.style.opacity = pattern.kind === 'fixed' ? '1' : '0.92';
      if (glowRef.current) {
        glowRef.current.style.opacity = pattern.kind === 'fixed' ? '0.45' : '0.28';
      }
      return;
    }

    const durationMs = Math.max(1200, Math.round(pattern.visualPeriodS * 1000));
    const keyframes = buildWaapiKeyframes(pattern);
    const lampAnim = lamp.animate(keyframes, {
      duration: durationMs,
      iterations: Infinity,
      easing: 'linear',
    });

    const glowAnim = glowRef.current?.animate(
      keyframes.map((f) => ({
        offset: f.offset,
        opacity: Number(f.opacity ?? 0.2) > 0.5 ? 0.55 : 0.04,
      })),
      {
        duration: durationMs,
        iterations: Infinity,
        easing: 'linear',
      }
    );

    return () => {
      lampAnim.cancel();
      glowAnim?.cancel();
    };
  }, [shouldAnimate, pattern, primaryHex, syncEpoch]);

  const stripStyle = {
    '--phase-gradient': gradient,
    '--period-s': `${Math.max(1.2, pattern.visualPeriodS)}s`,
    '--beacon-color': primaryHex,
  } as CSSProperties;

  if (variant === 'card') {
    return (
      <div
        ref={rootRef}
        className={`beacon-strip beacon-strip-card${shouldAnimate ? ' is-live' : ''}`}
        style={stripStyle}
        aria-label={`Light characteristic ${pattern.raw}: ${pattern.humanDescription}`}
      >
        <div className="beacon-strip-meta">
          <span className="beacon-lamp-wrap" aria-hidden="true">
            <span className="beacon-lamp-dot" ref={lampRef} style={{ backgroundColor: primaryHex }} />
          </span>
          <span className="mono beacon-code">{pattern.raw}</span>
        </div>
        <div className="beacon-phase-track" aria-hidden="true">
          <span className="beacon-phase-fill" style={{ backgroundImage: gradient }} />
          {shouldAnimate && (
            <span key={syncEpoch} className="beacon-phase-playhead" />
          )}
        </div>
      </div>
    );
  }

  const ticks =
    pattern.kind === 'fixed'
      ? ['Continuous']
      : ['0s', `${Number((pattern.periodS / 2).toFixed(1))}s`, `${pattern.periodS}s`];

  return (
    <div
      ref={rootRef}
      className={`beacon-panel beacon-panel-${variant}${shouldAnimate ? ' is-live' : ''}`}
      style={stripStyle}
    >
      <div className="beacon-panel-head">
        <div className="beacon-lantern-stage" aria-hidden="true">
          <span className="beacon-glow" ref={glowRef} />
          <span className="beacon-lens-core" ref={lampRef} style={{ backgroundColor: primaryHex }} />
        </div>
        <div className="beacon-panel-info">
          <p className="eyebrow">{label ?? 'Live IALA Beacon Pattern'}</p>
          <div className="beacon-code-row">
            <strong className="mono beacon-code-lg">{pattern.raw}</strong>
            <span className="pill-tag">
              {pattern.kind === 'fixed' ? 'Fixed' : `${pattern.periodS}s cycle`}
            </span>
            <span className="pill-tag">{pattern.litDutyPct}% lit</span>
          </div>
          <p className="muted beacon-desc">
            {pattern.humanDescription}
            {pattern.wcagCapped ? ' (Visual playback slowed for eye safety.)' : ''}
            {prefersReduced && pattern.kind !== 'fixed' ? ' Showing static phase diagram per reduced-motion preference.' : ''}
          </p>
        </div>

        {variant === 'detail' && pattern.kind !== 'fixed' && controlledPlaying === undefined && (
          <button
            type="button"
            className="btn-secondary beacon-toggle-btn"
            onClick={() => setLocalPlaying((prev) => !prev)}
          >
            {isPlaying ? 'Pause' : 'Play'}
          </button>
        )}
      </div>

      <div className="beacon-diagram">
        <div
          className="beacon-phase-track beacon-phase-track-lg"
          role="img"
          aria-label={`Phase timing diagram for ${pattern.raw}: ${pattern.humanDescription}`}
        >
          <span className="beacon-phase-fill" style={{ backgroundImage: gradient }} />
          {shouldAnimate && (
            <span key={syncEpoch} className="beacon-phase-playhead" />
          )}
        </div>
        <div className="beacon-ticks mono muted" aria-hidden="true">
          {ticks.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
