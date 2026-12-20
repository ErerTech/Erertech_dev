import { LOGO_LANDMARKS_2D } from './digitalPeaksGeometry';

/**
 * Centralized ErerTech Motion Design System.
 *
 * Pure TypeScript constants and math helpers (zero DOM/GSAP imports)
 * so timing guarantees, magnetic displacement, and brand geometry can be
 * shared across components and verified with deterministic unit tests.
 */

export const MOTION_DURATION = {
  /** Micro-interactions: 150ms to 300ms */
  micro: 0.22,
  /** Component reveals: 400ms to 800ms */
  reveal: 0.64,
  /** Section transitions: 600ms to 1000ms */
  section: 0.8,
  /** Page transitions: 350ms to 600ms */
  page: 0.48,
  /** Fullscreen menu geometric curtain and link stagger */
  menu: 0.62,
  /** Preloader exit curtain sweep */
  preloaderExit: 0.72,
  /** Custom cursor follow smoothing */
  cursor: 0.24,
} as const;

export const MOTION_EASE = {
  /** Confident architectural deceleration without bounce */
  primary: 'power3.out',
  /** Dramatic cinematic expo settle */
  expo: 'expo.out',
  /** Subtle secondary glide */
  smooth: 'power2.out',
  /** Balanced geometric sweep */
  inOut: 'power3.inOut',
  /** Crisp exit */
  exit: 'power2.in',
  /** Scrubbed ScrollTrigger timelines */
  linear: 'none',
} as const;

export const MOTION_STAGGER = {
  nav: 0.05,
  text: 0.075,
  heroLine: 0.11,
  chars: 0.036,
  menu: 0.042,
  words: 0.028,
} as const;

export interface RectBounds {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface Offset2D {
  x: number;
  y: number;
}

/**
 * Computes a restrained desktop magnetic offset relative to an element's center,
 * strictly clamped to [-maxPull, +maxPull] pixels on each axis.
 */
export function computeMagneticOffset(
  clientX: number,
  clientY: number,
  rect: RectBounds,
  maxPull = 7,
  strength = 0.22,
): Offset2D {
  if (
    !Number.isFinite(clientX) ||
    !Number.isFinite(clientY) ||
    !Number.isFinite(rect.width) ||
    !Number.isFinite(rect.height) ||
    rect.width <= 0 ||
    rect.height <= 0 ||
    maxPull <= 0 ||
    strength <= 0
  ) {
    return { x: 0, y: 0 };
  }

  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;
  const rawX = (clientX - centerX) * strength;
  const rawY = (clientY - centerY) * strength;

  const clamp = (value: number, limit: number) =>
    Math.max(-limit, Math.min(limit, value));

  return {
    x: Number(clamp(rawX, maxPull).toFixed(2)),
    y: Number(clamp(rawY, maxPull).toFixed(2)),
  };
}

/**
 * Generates normalized SVG polygon / polyline points (in a 1000x360 coordinate space)
 * derived directly from the official ErerTech twin-peak brand landmarks for the
 * restrained orange geometric page transition crest.
 */
export function buildMountainCrestGeometry(width = 1000, height = 360) {
  const mapX = (nx: number) => Number((nx * width).toFixed(1));
  const mapY = (ny: number) => Number((ny * height).toFixed(1));

  const p1L = { x: mapX(LOGO_LANDMARKS_2D.p1LeftBase.x), y: height };
  const p1A = { x: mapX(LOGO_LANDMARKS_2D.p1Apex.x), y: mapY(LOGO_LANDMARKS_2D.p1Apex.y) };
  const saddle = { x: mapX(LOGO_LANDMARKS_2D.saddle.x), y: mapY(LOGO_LANDMARKS_2D.saddle.y) };
  const p2A = { x: mapX(LOGO_LANDMARKS_2D.p2Apex.x), y: mapY(LOGO_LANDMARKS_2D.p2Apex.y) };
  const p2R = { x: mapX(LOGO_LANDMARKS_2D.p2RightBase.x), y: height };

  const silhouettePolygon = [
    `0,${height}`,
    `${p1L.x},${p1L.y}`,
    `${p1A.x},${p1A.y}`,
    `${saddle.x},${saddle.y}`,
    `${p2A.x},${p2A.y}`,
    `${p2R.x},${p2R.y}`,
    `${width},${height}`,
  ].join(' ');

  const ridgePolyline = [
    `${p1L.x},${p1L.y}`,
    `${p1A.x},${p1A.y}`,
    `${saddle.x},${saddle.y}`,
    `${p2A.x},${p2A.y}`,
    `${p2R.x},${p2R.y}`,
  ].join(' ');

  return {
    p1Apex: p1A,
    saddle,
    p2Apex: p2A,
    silhouettePolygon,
    ridgePolyline,
  };
}
