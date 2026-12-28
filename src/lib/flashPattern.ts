import type { FlashColor, LightColor } from '../types';

export type FlashKind =
  | 'fixed'
  | 'flashing'
  | 'group-flashing'
  | 'composite-flashing'
  | 'occulting'
  | 'isophase'
  | 'alternating'
  | 'quick';

export interface FlashSegment {
  startS: number;
  endS: number;
  startPct: number;
  widthPct: number;
  color: LightColor;
  on: boolean;
}

export interface ParsedFlashPattern {
  raw: string;
  kind: FlashKind;
  periodS: number;
  visualPeriodS: number;
  color: FlashColor;
  groups: number[];
  segments: FlashSegment[];
  litDutyPct: number;
  humanDescription: string;
  wcagCapped: boolean;
}

const COLOR_HEX: Record<LightColor, string> = {
  white: '#fef3c7',
  amber: '#f59e0b',
  red: '#f87171',
  green: '#34d399',
  off: 'transparent',
};

const COLOR_NAMES: Record<FlashColor, string> = {
  white: 'white',
  red: 'red',
  green: 'green',
  amber: 'amber',
  'alt-wr': 'alternating white and red',
};

export function getLightColorHex(color: LightColor): string {
  return COLOR_HEX[color];
}

export function getPrimaryFlashHex(color: FlashColor): string {
  if (color === 'red') return COLOR_HEX.red;
  if (color === 'green') return COLOR_HEX.green;
  if (color === 'amber') return COLOR_HEX.amber;
  return COLOR_HEX.white;
}

function parseColorCode(code: string | undefined, fallback: FlashColor): FlashColor {
  if (!code) return fallback;
  const upper = code.toUpperCase();
  if (upper.includes('WR') || upper.includes('RW')) return 'alt-wr';
  if (upper === 'R') return 'red';
  if (upper === 'G') return 'green';
  if (upper === 'Y' || upper === 'A') return 'amber';
  if (upper === 'W') return 'white';
  return fallback;
}

function parseGroups(groupText: string | undefined): number[] {
  if (!groupText) return [1];
  const nums = groupText
    .split('+')
    .map((part) => Number.parseInt(part.trim(), 10))
    .filter((n) => Number.isFinite(n) && n > 0 && n <= 12);
  return nums.length ? nums : [1];
}

function finalizeSegments(rawSegs: Array<{ startS: number; endS: number; color: LightColor; on: boolean }>, periodS: number): FlashSegment[] {
  const safePeriod = periodS > 0 ? periodS : 1;
  return rawSegs
    .filter((s) => s.endS > s.startS)
    .map((s) => ({
      ...s,
      startPct: Number(((s.startS / safePeriod) * 100).toFixed(3)),
      widthPct: Number((((s.endS - s.startS) / safePeriod) * 100).toFixed(3)),
    }));
}

function buildFlashSequence(
  groups: number[],
  periodS: number,
  color: LightColor,
  flashDurationS: number,
  intraGapS: number,
  interGroupGapS: number
): FlashSegment[] {
  const segs: Array<{ startS: number; endS: number; color: LightColor; on: boolean }> = [];
  let cursor = 0;

  groups.forEach((count, gIdx) => {
    for (let i = 0; i < count; i++) {
      const startS = Math.min(cursor, periodS);
      const endS = Math.min(cursor + flashDurationS, periodS);
      segs.push({ startS, endS, color, on: true });
      cursor = endS;
      if (i < count - 1) {
        const gapEnd = Math.min(cursor + intraGapS, periodS);
        segs.push({ startS: cursor, endS: gapEnd, color: 'off', on: false });
        cursor = gapEnd;
      }
    }
    if (gIdx < groups.length - 1) {
      const gapEnd = Math.min(cursor + interGroupGapS, periodS);
      segs.push({ startS: cursor, endS: gapEnd, color: 'off', on: false });
      cursor = gapEnd;
    }
  });

  if (cursor < periodS) {
    segs.push({ startS: cursor, endS: periodS, color: 'off', on: false });
  }

  return finalizeSegments(segs, periodS);
}

function buildOccultingSequence(
  groups: number[],
  periodS: number,
  color: LightColor,
  eclipseS: number,
  intraLitS: number,
  interGroupLitS: number
): FlashSegment[] {
  const segs: Array<{ startS: number; endS: number; color: LightColor; on: boolean }> = [];
  const totalEclipses = groups.reduce((a, b) => a + b, 0);
  const gapBudget = (totalEclipses - groups.length) * intraLitS + (groups.length - 1) * interGroupLitS;
  const totalEclipseTime = totalEclipses * eclipseS;
  const leadLit = Math.max(eclipseS, periodS - totalEclipseTime - gapBudget);

  let cursor = Math.min(leadLit, periodS);
  segs.push({ startS: 0, endS: cursor, color, on: true });

  groups.forEach((count, gIdx) => {
    for (let i = 0; i < count; i++) {
      const darkEnd = Math.min(cursor + eclipseS, periodS);
      segs.push({ startS: cursor, endS: darkEnd, color: 'off', on: false });
      cursor = darkEnd;
      if (i < count - 1) {
        const litEnd = Math.min(cursor + intraLitS, periodS);
        segs.push({ startS: cursor, endS: litEnd, color, on: true });
        cursor = litEnd;
      }
    }
    if (gIdx < groups.length - 1) {
      const litEnd = Math.min(cursor + interGroupLitS, periodS);
      segs.push({ startS: cursor, endS: litEnd, color, on: true });
      cursor = litEnd;
    }
  });

  if (cursor < periodS) {
    segs.push({ startS: cursor, endS: periodS, color, on: true });
  }

  return finalizeSegments(segs, periodS);
}

function buildHumanDescription(
  kind: FlashKind,
  color: FlashColor,
  groups: number[],
  periodS: number
): string {
  const colorLabel = COLOR_NAMES[color];
  if (kind === 'fixed') return `Steady continuous ${colorLabel} light`;
  if (kind === 'isophase') return `Equal ${colorLabel} light and dark phases every ${periodS} s`;
  if (kind === 'alternating') {
    const half = Number((periodS / 2).toFixed(1));
    return `Alternating white and red sectors (${half} s each) over ${periodS} s`;
  }
  if (kind === 'quick') {
    const total = groups.reduce((a, b) => a + b, 0);
    return total > 1
      ? `Quick group of ${total} ${colorLabel} flashes every ${periodS} s`
      : `Rapid quick-flashing ${colorLabel} beacon (visually paced for eye safety)`;
  }
  if (kind === 'occulting') {
    const label = groups.length > 1 ? `groups of ${groups.join('+')}` : `${groups[0]} eclipse${groups[0] === 1 ? '' : 's'}`;
    return `Mostly lit ${colorLabel} beam interrupted by ${label} every ${periodS} s`;
  }
  if (kind === 'composite-flashing') {
    return `Composite group of ${groups.join('+')} ${colorLabel} flashes every ${periodS} s`;
  }
  if (kind === 'group-flashing') {
    return `Group of ${groups[0]} ${colorLabel} flashes every ${periodS} s`;
  }
  return `Single ${colorLabel} flash every ${periodS} s`;
}

/**
 * Parses standard IALA maritime light characteristics such as:
 * "Fl W 10s", "Fl(2) W 15s", "Fl(2+1) W 30s", "Oc(3) W 15s",
 * "Iso W 4s", "Al WR 30s", "Q W", "Q(3) W 10s", and "F W".
 */
export function parseLightCharacteristic(
  rawInput: string,
  fallbackPeriodS = 10,
  fallbackColor: FlashColor = 'white'
): ParsedFlashPattern {
  const raw = rawInput.trim();
  const normalized = raw.replace(/\s+/g, ' ');
  const match = /^(VQ|Q|Fl|Oc|Iso|Al|F)(?:\(([\d+]+)\))?(?:\s+([WRGYA]{1,2}))?(?:\s+(\d+(?:\.\d+)?)s?)?$/i.exec(
    normalized
  );

  if (!match) {
    const periodS = fallbackPeriodS > 0 ? fallbackPeriodS : 10;
    const solidColor: LightColor = fallbackColor === 'alt-wr' ? 'white' : fallbackColor;
    const segments = buildFlashSequence([1], periodS, solidColor, Math.min(1.0, periodS * 0.16), 0, 0);
    return {
      raw,
      kind: 'flashing',
      periodS,
      visualPeriodS: periodS,
      color: fallbackColor,
      groups: [1],
      segments,
      litDutyPct: Math.round((segments.filter((s) => s.on).reduce((acc, s) => acc + (s.endS - s.startS), 0) / periodS) * 100),
      humanDescription: buildHumanDescription('flashing', fallbackColor, [1], periodS),
      wcagCapped: false,
    };
  }

  const code = match[1].toUpperCase();
  const groups = parseGroups(match[2]);
  const color = parseColorCode(match[3], fallbackColor);
  const parsedPeriod = match[4] ? Number.parseFloat(match[4]) : fallbackPeriodS;
  const solidColor: LightColor = color === 'alt-wr' ? 'white' : color;

  let kind: FlashKind = 'flashing';
  let periodS = parsedPeriod > 0 ? parsedPeriod : fallbackPeriodS || 10;
  let segments: FlashSegment[] = [];
  let wcagCapped = false;

  if (code === 'F') {
    kind = 'fixed';
    periodS = 0;
    segments = [{ startS: 0, endS: 1, startPct: 0, widthPct: 100, color: solidColor, on: true }];
  } else if (code === 'ISO') {
    kind = 'isophase';
    const half = periodS / 2;
    segments = finalizeSegments(
      [
        { startS: 0, endS: half, color: solidColor, on: true },
        { startS: half, endS: periodS, color: 'off', on: false },
      ],
      periodS
    );
  } else if (code === 'AL') {
    kind = 'alternating';
    const half = periodS / 2;
    const c1: LightColor = 'white';
    const c2: LightColor = 'red';
    const flash = Math.min(2.2, half * 0.42);
    segments = finalizeSegments(
      [
        { startS: 0, endS: flash, color: c1, on: true },
        { startS: flash, endS: half, color: 'off', on: false },
        { startS: half, endS: half + flash, color: c2, on: true },
        { startS: half + flash, endS: periodS, color: 'off', on: false },
      ],
      periodS
    );
  } else if (code === 'OC') {
    kind = 'occulting';
    const totalEclipses = groups.reduce((a, b) => a + b, 0);
    const eclipseS = Math.min(1.2, Math.max(0.6, (periodS * 0.35) / Math.max(1, totalEclipses)));
    const intraLitS = Math.min(1.4, Math.max(0.7, eclipseS * 1.15));
    const interGroupLitS = Math.min(2.4, Math.max(1.2, intraLitS * 1.7));
    segments = buildOccultingSequence(groups, periodS, solidColor, eclipseS, intraLitS, interGroupLitS);
  } else if (code === 'Q' || code === 'VQ') {
    kind = 'quick';
    const totalFlashes = groups.reduce((a, b) => a + b, 0);
    if (!match[4]) {
      // Safe continuous quick flashing visual cycle: 1 flash per 1.2s (well below WCAG 3/s limit)
      periodS = 1.2;
      wcagCapped = true;
      segments = buildFlashSequence([1], periodS, solidColor, 0.45, 0, 0);
    } else {
      const flashS = Math.min(0.65, (periodS * 0.42) / Math.max(1, totalFlashes));
      const intraGap = Math.max(0.45, flashS * 1.1);
      const interGap = intraGap * 1.8;
      segments = buildFlashSequence(groups, periodS, solidColor, flashS, intraGap, interGap);
      if (totalFlashes / Math.max(0.5, periodS) > 2) wcagCapped = true;
    }
  } else {
    // Fl
    kind = groups.length > 1 ? 'composite-flashing' : groups[0] > 1 ? 'group-flashing' : 'flashing';
    const totalFlashes = groups.reduce((a, b) => a + b, 0);
    const activeBudget = Math.min(periodS * 0.56, Math.max(1.2, totalFlashes * 2.1));
    const slots = totalFlashes + Math.max(0, totalFlashes - groups.length) * 1.1 + (groups.length - 1) * 2.0;
    const unit = activeBudget / Math.max(1, slots);
    const flashS = Math.max(0.45, Math.min(1.15, unit));
    const intraGap = Math.max(0.55, unit * 1.1);
    const interGap = Math.max(1.2, unit * 2.0);
    segments = buildFlashSequence(groups, periodS, solidColor, flashS, intraGap, interGap);
  }

  // Enforce WCAG 2.3.1 safety: never exceed ~1.5 flashes per second visually
  const flashCount = segments.filter((s) => s.on).length;
  let visualPeriodS = periodS;
  if (kind !== 'fixed' && visualPeriodS > 0 && flashCount / visualPeriodS > 1.5) {
    visualPeriodS = Number((flashCount / 1.0).toFixed(1));
    wcagCapped = true;
  }

  const totalOn = segments.filter((s) => s.on).reduce((acc, s) => acc + (s.endS - s.startS), 0);
  const denom = kind === 'fixed' ? 1 : Math.max(0.001, periodS);
  const litDutyPct = Math.round((totalOn / denom) * 100);

  return {
    raw,
    kind,
    periodS,
    visualPeriodS,
    color,
    groups,
    segments,
    litDutyPct,
    humanDescription: buildHumanDescription(kind, color, groups, periodS),
    wcagCapped,
  };
}

/**
 * Generates CSS linear-gradient stops representing the exact lit/eclipse phase bar.
 */
export function buildPhaseGradient(pattern: ParsedFlashPattern): string {
  if (pattern.kind === 'fixed') {
    const hex = getPrimaryFlashHex(pattern.color);
    return `linear-gradient(90deg, ${hex} 0%, ${hex} 100%)`;
  }

  const stops: string[] = [];
  for (const seg of pattern.segments) {
    const hex = seg.on ? getLightColorHex(seg.color) : 'rgba(148, 163, 184, 0.14)';
    stops.push(`${hex} ${seg.startPct.toFixed(2)}%`);
    stops.push(`${hex} ${(seg.startPct + seg.widthPct).toFixed(2)}%`);
  }
  return `linear-gradient(90deg, ${stops.join(', ')})`;
}

/**
 * Builds Web Animations API keyframes for GPU-composited opacity/color lamp pulsing.
 */
export function buildWaapiKeyframes(pattern: ParsedFlashPattern): Keyframe[] {
  if (pattern.kind === 'fixed') {
    const hex = getPrimaryFlashHex(pattern.color);
    return [{ opacity: 1, backgroundColor: hex }];
  }

  const frames: Keyframe[] = [];
  for (const seg of pattern.segments) {
    const startOffset = Math.max(0, Math.min(1, seg.startPct / 100));
    const endOffset = Math.max(startOffset, Math.min(1, (seg.startPct + seg.widthPct) / 100));
    const hex = seg.on ? getLightColorHex(seg.color) : 'rgba(148, 163, 184, 0.25)';
    const opacity = seg.on ? 1 : 0.16;

    frames.push({ offset: startOffset, opacity, backgroundColor: hex });
    if (endOffset - startOffset > 0.004) {
      frames.push({ offset: Number((endOffset - 0.002).toFixed(4)), opacity, backgroundColor: hex });
    }
  }
  const last = pattern.segments[pattern.segments.length - 1];
  frames.push({
    offset: 1,
    opacity: last?.on ? 1 : 0.16,
    backgroundColor: last?.on ? getLightColorHex(last.color) : 'rgba(148, 163, 184, 0.25)',
  });

  // Sort strictly ascending and keep valid offsets
  frames.sort((a, b) => (a.offset ?? 0) - (b.offset ?? 0));
  return frames;
}
