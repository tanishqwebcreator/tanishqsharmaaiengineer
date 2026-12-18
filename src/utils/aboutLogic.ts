export const RAD = Math.PI / 180;

export function shouldShowIntro(search: string): boolean {
  return /(^|[?&])intro(=|&|$)/.test(search);
}

export function computeChapterNumbers(hasIntro: boolean): {
  from: string;
  timeline: string;
  switchSec: string;
  projects: string;
  goals: string | null;
  hobby: string;
} {
  if (hasIntro) {
    return {
      from: '01',
      timeline: '02',
      switchSec: '03',
      projects: '04',
      goals: '05',
      hobby: '06',
    };
  }
  return {
    from: '01',
    timeline: '02',
    switchSec: '03',
    projects: '04',
    goals: null,
    hobby: '05',
  };
}

export function isPlaceholderText(text: string): boolean {
  return /^\s*(TODO|Vul aan)\b/i.test(text);
}

export function decodeGlobeBytes(b64: string): Uint8Array {
  if (typeof atob === 'function') {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  return Uint8Array.from(Buffer.from(b64, 'base64'));
}

export function generateGlobeCoords(count: number): {
  lon: Float32Array;
  lat: Float32Array;
} {
  const lon = new Float32Array(count);
  const lat = new Float32Array(count);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const th = golden * i;
    lat[i] = Math.asin(y) / RAD;
    lon[i] = Math.atan2(Math.sin(th) * r, Math.cos(th) * r) / RAD;
  }
  return { lon, lat };
}

export function projectGlobePoint(
  lonDeg: number,
  latDeg: number,
  rotLonDeg: number,
  rotLatDeg: number,
  cx: number,
  cy: number,
  radius: number,
): { x: number; y: number; z: number } | null {
  const sinP = Math.sin(rotLatDeg * RAD);
  const cosP = Math.cos(rotLatDeg * RAD);
  const phi = latDeg * RAD;
  const dl = (lonDeg - rotLonDeg) * RAD;
  const cosPhi = Math.cos(phi);
  const sinPhi = Math.sin(phi);
  const z = sinP * sinPhi + cosP * cosPhi * Math.cos(dl);
  if (z <= 0) return null;
  const x = cx + radius * cosPhi * Math.sin(dl);
  const y = cy - radius * (cosP * sinPhi - sinP * cosPhi * Math.cos(dl));
  return { x, y, z };
}

export function clampPolaroid(n: number): number {
  return n < -1 ? -1 : n > 1 ? 1 : n;
}

export function computePolaroidTarget(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number },
): { x: number; y: number } {
  if (!rect.width || !rect.height) return { x: 0, y: 0 };
  return {
    x: clampPolaroid(((clientX - rect.left) / rect.width) * 2 - 1),
    y: clampPolaroid(((clientY - rect.top) / rect.height) * 2 - 1),
  };
}

export function airpodsSpan(p: number, a: number, b: number): number {
  const t = Math.max(0, Math.min(1, (p - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

export function computeScreenCoverUV(
  imgWidth: number,
  imgHeight: number,
  screenW: number,
  screenH: number,
): { repeatX: number; repeatY: number; offsetX: number; offsetY: number } {
  const target = screenW / screenH;
  const actual = imgWidth / imgHeight;
  if (actual > target) {
    const rx = target / actual;
    return { repeatX: rx, repeatY: 1, offsetX: (1 - rx) / 2, offsetY: 0 };
  }
  const ry = actual / target;
  return { repeatX: 1, repeatY: ry, offsetX: 0, offsetY: (1 - ry) / 2 };
}

export const EQ_RAMP: ReadonlyArray<readonly [number, number]> = [
  [0.0, 0.42],
  [0.4, 0.58],
  [0.62, 0.75],
  [0.8, 0.9],
];

export function computeEqLevel(i: number, t: number, n: number): number {
  const a = Math.sin(t * 1.7 + i * 0.55);
  const b = Math.sin(t * 2.9 + i * 0.21 + 1.3);
  const c = Math.sin(t * 0.7 + i * 0.9 + 2.1);
  const v = 0.7 + 0.18 * a + 0.12 * b + 0.09 * c;
  const tilt = 1.06 - (i / n) * 0.18;
  return Math.max(0.06, Math.min(1, v * tilt));
}

export function computeEqBandAlpha(f: number): number {
  let a = EQ_RAMP[0][1];
  for (const [at, val] of EQ_RAMP) if (f >= at) a = val;
  return a;
}

export function wrapCarouselIndex(position: number, count: number): number {
  if (count <= 0) return 0;
  const rounded = Math.round(position);
  return ((rounded % count) + count) % count;
}

export function wrapCarouselOffset(rawOffset: number, count: number): number {
  if (count <= 0) return 0;
  const half = count / 2;
  let d = ((rawOffset % count) + count) % count;
  if (d > half) d -= count;
  return d;
}

export interface ConcaveTransform {
  x: number;
  z: number;
  rotateYDeg: number;
  rotateXDeg: number;
  scale: number;
  dimOpacity: number;
  zIndex: number;
  visible: boolean;
}

export function computeConcavePanelTransform(
  offset: number,
  options: {
    cardWidth: number;
    gap: number;
    curvature: number;
    dim: number;
    tilt?: number;
  },
): ConcaveTransform {
  const { cardWidth, gap, curvature, dim, tilt = 0 } = options;
  const absOff = Math.abs(offset);
  const clampedCurve = Math.max(0.1, Math.min(1.5, curvature));
  const stepAngle = 0.36 * clampedCurve;
  const radius = (cardWidth + gap) / (2 * Math.sin(stepAngle / 2));
  const theta = offset * stepAngle;

  const x = radius * Math.sin(theta) || 0;
  const z = radius * (1 - Math.cos(theta)) || 0;
  const rotateYDeg = (-theta * 180) / Math.PI || 0;
  const rotateXDeg = tilt;
  const scale = 1 - Math.min(0.08, absOff * 0.014);
  const dimOpacity = Math.min(0.75, absOff * dim * 0.55);
  const zIndex = Math.round(100 - absOff * 10);
  const visible = absOff <= 3.35;

  return { x, z, rotateYDeg, rotateXDeg, scale, dimOpacity, zIndex, visible };
}

export const SCROLL_CAROUSEL_START_HOLD = 0.03;
export const SCROLL_CAROUSEL_END_HOLD = 0.08;
export const SCROLL_CAROUSEL_SPAN = 1 - SCROLL_CAROUSEL_START_HOLD - SCROLL_CAROUSEL_END_HOLD;

export interface ScrollCarouselState {
  rawProgress: number;
  slideProgress: number;
  position: number;
  activeIndex: number;
  atEnd: boolean;
}

export function computeScrollCarouselState(
  rectTop: number,
  runwayHeight: number,
  viewportHeight: number,
  count: number,
): ScrollCarouselState {
  if (count <= 1) {
    return { rawProgress: 0, slideProgress: 0, position: 0, activeIndex: 0, atEnd: true };
  }
  const pinnedDistance = Math.max(1, runwayHeight - viewportHeight);
  const rawProgress = Math.max(0, Math.min(1, -rectTop / pinnedDistance));
  const slideProgress = Math.max(
    0,
    Math.min(1, (rawProgress - SCROLL_CAROUSEL_START_HOLD) / SCROLL_CAROUSEL_SPAN),
  );
  const position = slideProgress * (count - 1);
  const activeIndex = Math.min(count - 1, Math.max(0, Math.round(position)));
  const atEnd = rawProgress >= SCROLL_CAROUSEL_START_HOLD + SCROLL_CAROUSEL_SPAN - 1e-4;
  return { rawProgress, slideProgress, position, activeIndex, atEnd };
}

export function computeTargetScrollYForSlide(
  runwayDocTop: number,
  runwayHeight: number,
  viewportHeight: number,
  slideIndex: number,
  count: number,
): number {
  if (count <= 1) return Math.max(0, runwayDocTop);
  const clampedIdx = Math.max(0, Math.min(count - 1, Math.round(slideIndex)));
  const pinnedDistance = Math.max(0, runwayHeight - viewportHeight);
  const targetRaw =
    clampedIdx === 0
      ? 0.01
      : SCROLL_CAROUSEL_START_HOLD + (clampedIdx / (count - 1)) * SCROLL_CAROUSEL_SPAN;
  return Math.max(0, Math.round(runwayDocTop + targetRaw * pinnedDistance));
}


