import { LOGO_LANDMARKS_2D } from './digitalPeaksGeometry';

/**
 * Pure TypeScript helpers for the ErerTech Experience System.
 *
 * Kept completely decoupled from React/DOM/GSAP so preloader state transitions,
 * readiness damping, bypass rules, mountain clip-path geometry, and cursor
 * variant resolution can be verified with deterministic unit tests.
 */

export const PRELOADER_STORAGE_KEY = 'erertech-intro-seen';
export const PRELOADER_FAILSAFE_MS = 2600;

export type IntroPhase = 'loading' | 'exiting' | 'ready';

export type PreloaderStatusLabel = 'LOADING EXPERIENCE' | 'INITIALIZING' | 'READY';

export type CursorVariant =
  | 'default'
  | 'link'
  | 'project'
  | 'service'
  | 'drag'
  | 'contact'
  | 'media';

export interface PreloaderBypassOptions {
  prefersReducedMotion: boolean;
  sessionSeen: boolean;
  search: string;
}

/**
 * Determines whether the cinematic first-load preloader should run.
 * Bypasses immediately for reduced motion, returning visitors in the same
 * browser session, or explicit test/automation bypass query flags.
 */
export function shouldShowPreloader(options: PreloaderBypassOptions): boolean {
  if (options.prefersReducedMotion || options.sessionSeen) {
    return false;
  }

  if (options.search) {
    const params = new URLSearchParams(
      options.search.startsWith('?') ? options.search : `?${options.search}`,
    );
    if (
      params.get('autostart') === '1' ||
      params.get('skipIntro') === '1' ||
      params.get('skip_intro') === '1'
    ) {
      return false;
    }
  }

  return true;
}

/**
 * Computes real readiness target [0, 100] from concrete application readiness signals.
 */
export interface ReadinessSignals {
  mounted: boolean;
  fontsReady: boolean;
  brandAssetReady: boolean;
  elapsedMs: number;
  failsafeMs?: number;
}

export function computeReadinessTarget(signals: ReadinessSignals): number {
  const failsafe = signals.failsafeMs ?? PRELOADER_FAILSAFE_MS;
  if (signals.elapsedMs >= failsafe) {
    return 100;
  }

  let target = signals.mounted ? 32 : 8;
  if (signals.fontsReady) target += 34;
  if (signals.brandAssetReady) target += 34;

  return Math.max(0, Math.min(100, target));
}

/**
 * Smoothly steps the displayed percentage toward the real readiness target
 * using frame-rate independent exponential damping with a steady minimum climb
 * so tabular numerals remain readable without artificial timer jumps.
 */
export function stepPreloaderProgress(
  current: number,
  target: number,
  deltaMs: number,
): number {
  if (!Number.isFinite(current) || !Number.isFinite(target) || deltaMs <= 0) {
    return Math.max(0, Math.min(100, Number.isFinite(current) ? current : 0));
  }

  const clampedTarget = Math.max(current, Math.min(100, target));
  if (clampedTarget - current <= 0.35) {
    return clampedTarget;
  }

  // Smooth exponential approach capped so the 000 -> 100 reveal breathes cinematically (~1.1s–1.6s)
  const dt = Math.min(deltaMs, 48) / 1000;
  const maxRatePerSecond = clampedTarget >= 100 ? 92 : 68;
  const proportionalStep = (clampedTarget - current) * (1 - Math.exp(-5.4 * dt));
  const cappedStep = Math.min(proportionalStep, maxRatePerSecond * dt);
  const minStep = Math.min(clampedTarget - current, 16 * dt);

  return Math.min(clampedTarget, current + Math.max(cappedStep, minStep));
}

/**
 * Formats integer progress as a 3-digit tabular numeral string (`000`–`100`).
 */
export function formatPreloaderPercent(value: number): string {
  const rounded = Math.max(0, Math.min(100, Math.round(value)));
  return String(rounded).padStart(3, '0');
}

/**
 * Maps numeric preloader progress [0, 100] to the concise monochrome status copy.
 */
export function getPreloaderStatusLabel(progress: number): PreloaderStatusLabel {
  if (progress >= 99) return 'READY';
  if (progress >= 48) return 'INITIALIZING';
  return 'LOADING EXPERIENCE';
}

/**
 * Builds an animated CSS `clip-path: polygon(...)` string that morphs cleanly
 * from the official ErerTech twin-peak mountain silhouette (`progress = 0`)
 * into a full-viewport architectural rectangle (`progress = 1`).
 *
 * Used by both the Preloader Stage D orange expansion curtain and the
 * scroll-driven Addis Ababa orange brand manifesto reveal.
 */
export function buildMountainExpansionClipPath(progress: number): string {
  const t = Math.max(0, Math.min(1, Number.isFinite(progress) ? progress : 0));
  const lerp = (from: number, to: number) =>
    Number((from + (to - from) * t).toFixed(2));

  // Starting twin-peak mountain horizon derived from LOGO_LANDMARKS_2D
  // Left base -> Peak 1 summit -> Saddle -> Peak 2 summit -> Right base
  const p1X = LOGO_LANDMARKS_2D.p1Apex.x * 100; // ~38.6%
  const saddleX = LOGO_LANDMARKS_2D.saddle.x * 100; // ~50.2%
  const p2X = LOGO_LANDMARKS_2D.p2Apex.x * 100; // ~64.6%

  const leftEdgeY = lerp(96, 0);
  const p1ApexY = lerp(24, 0);
  const saddleY = lerp(58, 0);
  const p2ApexY = lerp(26, 0);
  const rightEdgeY = lerp(90, 0);

  return `polygon(0% ${leftEdgeY}%, ${p1X.toFixed(1)}% ${p1ApexY}%, ${saddleX.toFixed(1)}% ${saddleY}%, ${p2X.toFixed(1)}% ${p2ApexY}%, 100% ${rightEdgeY}%, 100% 100%, 0% 100%)`;
}

/**
 * Resolves a human-readable uppercase micro-label for the custom desktop cursor.
 */
export function getCursorLabel(variant: CursorVariant): string {
  switch (variant) {
    case 'project':
      return 'VIEW';
    case 'service':
      return 'EXPLORE';
    case 'drag':
      return 'DRAG';
    case 'contact':
      return "LET'S TALK";
    case 'media':
      return '↗';
    default:
      return '';
  }
}

/**
 * Validates raw `data-cursor` attribute values into a supported CursorVariant.
 */
export function normalizeCursorVariant(raw: string | null | undefined): CursorVariant {
  switch (raw?.trim().toLowerCase()) {
    case 'link':
      return 'link';
    case 'project':
      return 'project';
    case 'service':
      return 'service';
    case 'drag':
      return 'drag';
    case 'contact':
      return 'contact';
    case 'media':
      return 'media';
    default:
      return 'default';
  }
}
