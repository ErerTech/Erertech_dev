import { LOGO_LANDMARKS_2D } from './digitalPeaksGeometry';

/**
 * Pure TypeScript helpers for the ErerTech Experience System & First-Load Preloader.
 *
 * Kept completely decoupled from React/DOM/GSAP so the 5-state readiness machine,
 * critical-asset progress model, digit decomposition, dev-only replay parameter,
 * mountain clip-path geometry, and cursor variant resolution can be verified
 * deterministically with node:test.
 */

export const PRELOADER_STORAGE_KEY = 'erertech-intro-seen';
export const PRELOADER_FAILSAFE_MS = 2800;
export const PRELOADER_PENDING_CAP = 96;

/**
 * Five-stage first-load readiness & handoff state machine:
 * - initializing : Frame 01 immediate full-screen mount & architectural chrome entry
 * - loading      : Frames 02–03 real critical-asset tracking, twin-peak SVG draw, rolling digits
 * - ready        : Frame 04 100% completion, vertical digit mask exit, ERERTECH. wordmark reveal
 * - exiting      : Frames 05–06 mountain viewport expansion + orange sweep overlapping live Hero reveal
 * - complete     : Preloader unmounted, scroll unlocked, session marked seen
 */
export type IntroPhase =
  | 'initializing'
  | 'loading'
  | 'ready'
  | 'exiting'
  | 'complete';

export type PreloaderStatusLabel =
  | 'INITIALIZING'
  | 'LOADING ASSETS'
  | 'SYNCHRONIZING'
  | 'READY';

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
  isDev?: boolean;
}

/**
 * Determines whether the cinematic first-load preloader should run.
 *
 * Rules:
 * - Always respects `prefers-reduced-motion: reduce` (returns false).
 * - Honors automation/skip query flags (`?autostart=1`, `?skipIntro=1`, `?skip_intro=1`).
 * - Supports a development-only replay parameter (`?intro=1`) when `isDev` is true,
 *   allowing repeated previews during editing without exposing a production replay UI.
 * - Otherwise runs once per browser session (`!sessionSeen`).
 */
export function shouldShowPreloader(options: PreloaderBypassOptions): boolean {
  if (options.prefersReducedMotion) {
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
    if (options.isDev && params.get('intro') === '1') {
      return true;
    }
  }

  return !options.sessionSeen;
}

export function isIntroActivePhase(phase: IntroPhase): boolean {
  return phase !== 'complete';
}

export function isHeroRevealPhase(phase: IntroPhase): boolean {
  return phase === 'exiting' || phase === 'complete';
}

/**
 * Real critical readiness signals tracked by the Preloader.
 * Zero random timers or fabricated network percentages.
 */
export interface ReadinessSignals {
  domReady: boolean;
  fontsReady: boolean;
  brandAssetReady: boolean;
  heroFrameReady?: boolean;
  elapsedMs: number;
  failsafeMs?: number;
}

/**
 * Computes real readiness target [0, 100] from critical readiness signals.
 *
 * Guarantees:
 * - Never returns 100 before critical assets (`domReady`, `fontsReady`, `brandAssetReady`)
 *   are actually available, unless the failsafe timeout has elapsed.
 * - Caps pending progress cleanly at `PRELOADER_PENDING_CAP` (96) so users see honest
 *   progress without premature 100% jumps.
 */
export function computeReadinessTarget(signals: ReadinessSignals): number {
  const failsafe = signals.failsafeMs ?? PRELOADER_FAILSAFE_MS;
  if (signals.elapsedMs >= failsafe) {
    return 100;
  }

  const allCriticalReady =
    signals.domReady &&
    signals.fontsReady &&
    signals.brandAssetReady &&
    (signals.heroFrameReady ?? true);

  if (allCriticalReady) {
    return 100;
  }

  let target = signals.domReady ? 24 : 8;
  if (signals.fontsReady) target += 36;
  if (signals.brandAssetReady) target += 34;
  if (signals.heroFrameReady) target += 2;

  return Math.max(0, Math.min(PRELOADER_PENDING_CAP, target));
}

/**
 * Smoothly interpolates displayed progress toward the real readiness target
 * using frame-rate-independent exponential damping.
 *
 * - Never overshoots `target` (cannot display 100 before `target === 100`).
 * - Fast devices flow briskly through 000 -> 100 without artificial stalls.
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
  const remaining = clampedTarget - current;

  if (remaining <= 0.25) {
    return clampedTarget;
  }

  const dt = Math.min(deltaMs, 48) / 1000;
  const maxRatePerSecond = clampedTarget >= 100 ? 105 : 72;
  const damping = clampedTarget >= 100 ? 6.2 : 4.8;
  const proportionalStep = remaining * (1 - Math.exp(-damping * dt));
  const cappedStep = Math.min(proportionalStep, maxRatePerSecond * dt);
  const minStep = Math.min(remaining, (clampedTarget >= 100 ? 34 : 18) * dt);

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
 * Splits numeric progress [0, 100] into fixed 3-column integer digits `[hundreds, tens, ones]`
 * for vertical odometer reel transitions with zero layout shift.
 */
export function splitPercentDigits(value: number): [number, number, number] {
  const rounded = Math.max(0, Math.min(100, Math.round(value)));
  const hundreds = Math.floor(rounded / 100);
  const tens = Math.floor((rounded % 100) / 10);
  const ones = rounded % 10;
  return [hundreds, tens, ones];
}

/**
 * Maps readiness phase and numeric progress to restrained architectural status copy.
 */
export function getPreloaderStatusLabel(
  progress: number,
  phase: IntroPhase = 'loading',
): PreloaderStatusLabel {
  if (phase === 'initializing' || progress < 12) return 'INITIALIZING';
  if (phase === 'ready' || phase === 'exiting' || phase === 'complete' || progress >= 99.5) {
    return 'READY';
  }
  if (progress >= 72) return 'SYNCHRONIZING';
  return 'LOADING ASSETS';
}

/**
 * Builds an animated CSS `clip-path: polygon(...)` string that morphs cleanly
 * from the official ErerTech twin-peak mountain silhouette (`progress = 0`)
 * into a full-viewport architectural rectangle (`progress = 1`).
 *
 * Used by both the Preloader Frame 05 orange expansion layer and the
 * scroll-driven Addis Ababa orange brand manifesto reveal.
 */
export function buildMountainExpansionClipPath(progress: number): string {
  const t = Math.max(0, Math.min(1, Number.isFinite(progress) ? progress : 0));
  const lerp = (from: number, to: number) =>
    Number((from + (to - from) * t).toFixed(2));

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
 * Builds an upward-sweeping CSS `clip-path: polygon(...)` for Frame 05/06 exit:
 * starts as a full-screen orange plane (`progress = 0`), then sweeps upward with
 * an angular twin-peak lower edge silhouette until completely clear (`progress = 1`).
 */
export function buildMountainSweepOutClipPath(progress: number): string {
  const t = Math.max(0, Math.min(1, Number.isFinite(progress) ? progress : 0));
  const clampPct = (v: number) => Number(Math.max(0, Math.min(100, v)).toFixed(2));

  // As t progresses 0 -> 1, the bottom boundary lifts from 100% past 0% with peak offsets
  const peakRelief = Math.sin(t * Math.PI) * 28;
  const baseLine = (1 - t) * 124 - 12;

  const p1X = LOGO_LANDMARKS_2D.p1Apex.x * 100; // 38.6%
  const saddleX = LOGO_LANDMARKS_2D.saddle.x * 100; // 50.2%
  const p2X = LOGO_LANDMARKS_2D.p2Apex.x * 100; // 64.6%

  const leftY = clampPct(baseLine + peakRelief * 0.65);
  const p1Y = clampPct(baseLine - peakRelief * 0.72);
  const saddleY = clampPct(baseLine + peakRelief * 0.16);
  const p2Y = clampPct(baseLine - peakRelief * 0.68);
  const rightY = clampPct(baseLine + peakRelief * 0.55);

  return `polygon(0% 0%, 100% 0%, 100% ${rightY}%, ${p2X.toFixed(1)}% ${p2Y}%, ${saddleX.toFixed(1)}% ${saddleY}%, ${p1X.toFixed(1)}% ${p1Y}%, 0% ${leftY}%)`;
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
