import { useEffect, useMemo, useRef } from 'react';
import { BRAND_ASSETS, COMPANY_CONFIG } from '../../config/company';
import {
  LOGO_LANDMARKS_2D,
  logoToSvg,
  type Vec2,
} from '../../lib/digitalPeaksGeometry';
import {
  buildMountainExpansionClipPath,
  buildMountainSweepOutClipPath,
  computeReadinessTarget,
  formatPreloaderPercent,
  getPreloaderStatusLabel,
  type IntroPhase,
  PRELOADER_FAILSAFE_MS,
  splitPercentDigits,
  stepPreloaderProgress,
} from '../../lib/experience';
import { ensureGsapRegistered, gsap } from '../../lib/gsap';
import { MOTION_EASE } from '../../lib/motion';
import { useTheme } from '../../hooks/useTheme';
import { useExperience } from './ExperienceProvider';

const DIGITS_0_TO_9 = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;
const DIGITS_0_TO_1 = [0, 1] as const;
const WORDMARK_CHARS = [
  { char: 'E', bold: true },
  { char: 'R', bold: true },
  { char: 'E', bold: true },
  { char: 'R', bold: true },
  { char: 'T', bold: false },
  { char: 'E', bold: false },
  { char: 'C', bold: false },
  { char: 'H', bold: false },
] as const;

/**
 * Samples a 2D point along a polyline by normalized arc-length t in [0, 1].
 * Used to glide precision orange signal markers along the twin-peak ridges.
 */
function samplePolyline2D(points: readonly Vec2[], t: number): Vec2 {
  if (points.length === 0) return { x: 0, y: 0 };
  if (points.length === 1) return points[0];

  const clamped = Math.max(0, Math.min(1, t));
  const segLengths: number[] = [];
  let total = 0;

  for (let i = 0; i < points.length - 1; i += 1) {
    const len = Math.hypot(
      points[i + 1].x - points[i].x,
      points[i + 1].y - points[i].y,
    );
    segLengths.push(len);
    total += len;
  }

  if (total <= 1e-6) return points[0];

  let target = clamped * total;
  for (let i = 0; i < segLengths.length; i += 1) {
    if (target <= segLengths[i] || i === segLengths.length - 1) {
      const segT = segLengths[i] > 1e-6 ? target / segLengths[i] : 0;
      const a = points[i];
      const b = points[i + 1];
      return {
        x: a.x + (b.x - a.x) * segT,
        y: a.y + (b.y - a.y) * segT,
      };
    }
    target -= segLengths[i];
  }

  return points[points.length - 1];
}

/**
 * Cinematic 6-Frame First-Load Preloader for ErerTech.
 *
 * Orchestrates a single coordinated GSAP master sequence driven by a 5-stage
 * readiness state machine (`initializing -> loading -> ready -> exiting -> complete`):
 * - Frame 01: Full-screen theme-aware canvas, masked top-left brand & top-right
 *   Addis Ababa coordinates, oversized 3-column rolling digits rising through mask.
 * - Frame 02: Real critical-asset tracking (DOM, fonts, official logo assets, hero
 *   paint frame) with zero fake random intervals; twin-peak SVG stroke drawing &
 *   traveling orange edge signals.
 * - Frame 03: Full mountain geometry convergence, subtle official mark lock-in,
 *   deliberate composition scale/position shift approaching 100%.
 * - Frame 04: 100% lock -> rolling digits mask vertically out -> staggered
 *   character reveal of `ERERTECH` -> signature orange full stop `.`.
 * - Frame 05: Twin-peak mountain expands beyond viewport while an orange geometric
 *   layer morphs from the mountain silhouette to fill the screen, then sweeps
 *   upward along a twin-peak horizon edge.
 * - Frame 06: Before the orange sweep finishes, triggers `beginIntroExit()` so
 *   HeroSection headlines, Header navigation, ScrollIndicator, and DigitalPeaks
 *   enter as one continuous scene.
 */
export function Preloader() {
  const {
    introPhase,
    setIntroPhase,
    beginIntroExit,
    completeIntro,
    skipIntro,
  } = useExperience();
  const { resolvedTheme } = useTheme();

  if (introPhase === 'complete') {
    return null;
  }

  return (
    <PreloaderStage
      introPhase={introPhase}
      resolvedTheme={resolvedTheme}
      setIntroPhase={setIntroPhase}
      beginIntroExit={beginIntroExit}
      completeIntro={completeIntro}
      skipIntro={skipIntro}
    />
  );
}

interface PreloaderStageProps {
  introPhase: IntroPhase;
  resolvedTheme: 'light' | 'dark';
  setIntroPhase: (phase: IntroPhase) => void;
  beginIntroExit: () => void;
  completeIntro: () => void;
  skipIntro: () => void;
}

function PreloaderStage({
  introPhase,
  resolvedTheme,
  setIntroPhase,
  beginIntroExit,
  completeIntro,
  skipIntro,
}: PreloaderStageProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const stageContentRef = useRef<HTMLDivElement | null>(null);
  const topBarRef = useRef<HTMLDivElement | null>(null);
  const topRuleRef = useRef<HTMLDivElement | null>(null);
  const mountainRigRef = useRef<HTMLDivElement | null>(null);
  const officialMarkRef = useRef<HTMLImageElement | null>(null);

  // SVG stroke & signal refs
  const peak1StrokeRef = useRef<SVGPathElement | null>(null);
  const peak2StrokeRef = useRef<SVGPathElement | null>(null);
  const contourStrokeRef = useRef<SVGPathElement | null>(null);
  const signalRidgeRef = useRef<SVGPathElement | null>(null);
  const signalPulse1Ref = useRef<SVGPathElement | null>(null);
  const signalPulse2Ref = useRef<SVGPathElement | null>(null);
  const signalNode1Ref = useRef<SVGRectElement | null>(null);
  const signalNode2Ref = useRef<SVGRectElement | null>(null);
  const apexNodesRef = useRef<SVGGElement | null>(null);

  // Rolling 3-digit odometer refs (zero layout shift)
  const digitWrapRef = useRef<HTMLDivElement | null>(null);
  const digitSlotRefs = useRef<Array<HTMLSpanElement | null>>([null, null, null, null]);
  const reelHundredsRef = useRef<HTMLSpanElement | null>(null);
  const reelTensRef = useRef<HTMLSpanElement | null>(null);
  const reelOnesRef = useRef<HTMLSpanElement | null>(null);
  const percentSrRef = useRef<HTMLSpanElement | null>(null);
  const statusRef = useRef<HTMLSpanElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  // Frame 04 staggered wordmark + orange full stop refs
  const wordmarkCharRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const wordmarkPeriodRef = useRef<HTMLSpanElement | null>(null);

  // Frame 05 orange geometric transition layer
  const curtainRef = useRef<HTMLDivElement | null>(null);
  const hasTriggeredMasterExitRef = useRef(false);

  // Keep latest callbacks in refs so mount-only master sequence never tears down on phase changes
  const callbacksRef = useRef({
    setIntroPhase,
    beginIntroExit,
    completeIntro,
  });
  callbacksRef.current = { setIntroPhase, beginIntroExit, completeIntro };
  const initialThemeRef = useRef(resolvedTheme);

  // Exact twin-peak mountain SVG geometry derived mathematically from LOGO_LANDMARKS_2D
  const geometry = useMemo(() => {
    const w = 520;
    const h = 360;
    const m = (pt: { readonly x: number; readonly y: number }) =>
      logoToSvg(pt, w, h, 46, 36);

    const p1L = m(LOGO_LANDMARKS_2D.p1LeftBase);
    const p1A = m(LOGO_LANDMARKS_2D.p1Apex);
    const p1I = m(LOGO_LANDMARKS_2D.p1InnerApex);
    const p1R = m(LOGO_LANDMARKS_2D.p1RightBase);
    const s = m(LOGO_LANDMARKS_2D.saddle);
    const p2A = m(LOGO_LANDMARKS_2D.p2Apex);
    const p2I = m(LOGO_LANDMARKS_2D.p2InnerApex);
    const p2R = m(LOGO_LANDMARKS_2D.p2RightBase);

    const lerp2D = (a: Vec2, b: Vec2, t: number): Vec2 => ({
      x: Number((a.x + (b.x - a.x) * t).toFixed(1)),
      y: Number((a.y + (b.y - a.y) * t).toFixed(1)),
    });

    // Peak 1 asymmetric geometric chevron blade
    const peak1Path = `M ${p1L.x} ${p1L.y} L ${p1A.x} ${p1A.y} L ${p1R.x} ${p1R.y} L ${p1I.x} ${p1I.y} Z`;
    // Peak 2 interlocking chevron blade emerging cleanly from Peak 1's right flank at the saddle
    const peak2Path = `M ${s.x} ${s.y} L ${p2A.x} ${p2A.y} L ${p2R.x} ${p2R.y} L ${p2I.x} ${p2I.y} Z`;

    // Architectural elevation contour chords across both peaks
    const c1L = lerp2D(p1L, p1A, 0.34);
    const c1R = lerp2D(p1R, p1A, 0.34);
    const c2L = lerp2D(p1L, p1A, 0.64);
    const c2R = lerp2D(p1R, p1A, 0.64);
    const c3L = lerp2D(s, p2A, 0.44);
    const c3R = lerp2D(p2R, p2A, 0.66);

    const contourPath = [
      `M ${c1L.x} ${c1L.y} L ${c1R.x} ${c1R.y}`,
      `M ${c2L.x} ${c2L.y} L ${c2R.x} ${c2R.y}`,
      `M ${c3L.x} ${c3L.y} L ${c3R.x} ${c3R.y}`,
      `M ${p1I.x} ${p1I.y} L ${s.x} ${s.y}`,
      `M ${p2I.x} ${p2I.y} L ${s.x} ${s.y}`,
    ].join(' ');

    // Primary ridge signal polyline across both summits
    const ridgePoints: Vec2[] = [p1L, p1A, s, p2A, p2R];
    const signalRidgePath = `M ${p1L.x} ${p1L.y} L ${p1A.x} ${p1A.y} L ${s.x} ${s.y} L ${p2A.x} ${p2A.y} L ${p2R.x} ${p2R.y}`;

    // Secondary inner flank signal polyline
    const innerFlankPoints: Vec2[] = [p1R, p1I, p1A, s, p2I, p2A];
    const signalFlankPath = `M ${p1R.x} ${p1R.y} L ${p1I.x} ${p1I.y} L ${p1A.x} ${p1A.y} L ${s.x} ${s.y} L ${p2I.x} ${p2I.y} L ${p2A.x} ${p2A.y}`;

    return {
      w,
      h,
      peak1Path,
      peak2Path,
      contourPath,
      signalRidgePath,
      signalFlankPath,
      ridgePoints,
      innerFlankPoints,
      p1L,
      p1A,
      p1R,
      s,
      p2A,
      p2R,
    };
  }, []);

  useEffect(() => {
    ensureGsapRegistered();

    let cancelled = false;
    let rafId = 0;
    let entryTl: gsap.core.Timeline | null = null;
    let masterExitTl: gsap.core.Timeline | null = null;

    const startTime = performance.now();
    let lastTime = startTime;
    let currentProgress = 0;
    let lastDigits: [number, number, number] = [0, 0, 0];

    // Real critical-asset readiness flags (zero random intervals)
    let domReady =
      typeof document !== 'undefined' ? document.readyState !== 'loading' : true;
    let fontsReady = false;
    let brandAssetReady = false;
    let heroFrameReady = false;

    const onDomReady = () => {
      domReady = true;
    };
    if (!domReady && typeof document !== 'undefined') {
      document.addEventListener('DOMContentLoaded', onDomReady, { once: true });
    }

    // Track real hero paint frame readiness (two clean RAFs ensure main tree mounted)
    const heroPaintRaf = window.requestAnimationFrame(() => {
      if (!cancelled) {
        window.requestAnimationFrame(() => {
          heroFrameReady = true;
        });
      }
    });

    // Track real typography readiness (Space Grotesk / Inter / Geist Mono)
    if (typeof document !== 'undefined' && 'fonts' in document && document.fonts?.ready) {
      document.fonts.ready
        .then(() => {
          fontsReady = true;
        })
        .catch(() => {
          fontsReady = true;
        });
    } else {
      fontsReady = true;
    }

    // Track official uploaded ErerTech transparent PNG logo readiness (symbol + lockup for active theme)
    const isDarkInit = initialThemeRef.current === 'dark';
    const criticalImages = [
      isDarkInit ? BRAND_ASSETS.symbolWhite : BRAND_ASSETS.symbolBlack,
      isDarkInit ? BRAND_ASSETS.lockupWhite : BRAND_ASSETS.lockupBlack,
    ];
    let loadedImages = 0;
    const markImageSettled = () => {
      loadedImages += 1;
      if (loadedImages >= criticalImages.length) {
        brandAssetReady = true;
      }
    };

    criticalImages.forEach((src) => {
      const img = new Image();
      img.onload = markImageSettled;
      img.onerror = markImageSettled;
      img.src = src;
      if (img.complete) {
        markImageSettled();
      }
    });

    // Hard failsafe ensures the preloader can never stall even if fonts/network fail
    const failsafeTimer = window.setTimeout(() => {
      domReady = true;
      fontsReady = true;
      brandAssetReady = true;
      heroFrameReady = true;
    }, PRELOADER_FAILSAFE_MS);

    // Ultimate safety net: guarantees website usability if GSAP or animation fails unexpectedly
    const hardUnlockTimer = window.setTimeout(() => {
      if (!cancelled) {
        callbacksRef.current.beginIntroExit();
        callbacksRef.current.completeIntro();
      }
    }, PRELOADER_FAILSAFE_MS + 3400);

    // Helper: update individual rolling digit reels cleanly with GSAP
    const updateDigitReels = (
      digits: [number, number, number],
      snapFinal = false,
    ) => {
      const [h, t, o] = digits;
      if ((h !== lastDigits[0] || snapFinal) && reelHundredsRef.current) {
        gsap.to(reelHundredsRef.current, {
          yPercent: -h * (100 / DIGITS_0_TO_1.length),
          duration: snapFinal ? 0.16 : 0.26,
          ease: MOTION_EASE.expo,
          overwrite: 'auto',
        });
      }
      if ((t !== lastDigits[1] || snapFinal) && reelTensRef.current) {
        gsap.to(reelTensRef.current, {
          yPercent: -t * (100 / DIGITS_0_TO_9.length),
          duration: snapFinal ? 0.14 : 0.18,
          ease: MOTION_EASE.primary,
          overwrite: 'auto',
        });
      }
      if ((o !== lastDigits[2] || snapFinal) && reelOnesRef.current) {
        gsap.to(reelOnesRef.current, {
          yPercent: -o * (100 / DIGITS_0_TO_9.length),
          duration: snapFinal ? 0.1 : 0.08,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      }
      lastDigits = digits;
    };

    // FRAME 01: Immediate clean architectural chrome & masked numeral entrance
    entryTl = gsap.timeline({
      defaults: { ease: MOTION_EASE.expo },
      onComplete: () => {
        if (!cancelled && !hasTriggeredMasterExitRef.current) {
          callbacksRef.current.setIntroPhase('loading');
        }
      },
    });

    const topItems = topBarRef.current?.querySelectorAll('[data-frame1-reveal]');
    if (topItems && topItems.length > 0) {
      entryTl.fromTo(
        topItems,
        { yPercent: 110, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.42, stagger: 0.06 },
        0.02,
      );
    }
    if (topRuleRef.current) {
      entryTl.fromTo(
        topRuleRef.current,
        { scaleX: 0, transformOrigin: 'left center' },
        { scaleX: 1, duration: 0.48, ease: MOTION_EASE.smooth },
        0.04,
      );
    }

    const activeDigitSlots = digitSlotRefs.current.filter(
      (el): el is HTMLSpanElement => Boolean(el),
    );
    if (activeDigitSlots.length > 0) {
      entryTl.fromTo(
        activeDigitSlots,
        { yPercent: 112, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.5, stagger: 0.045 },
        0.06,
      );
    }

    // FRAMES 04 -> 05 -> 06: Coordinated Master Exit & Live Hero Handoff Sequence
    const runMasterExitSequence = () => {
      if (cancelled || hasTriggeredMasterExitRef.current) return;
      hasTriggeredMasterExitRef.current = true;
      callbacksRef.current.setIntroPhase('ready');

      const stage = stageContentRef.current;
      const curtainEl = curtainRef.current;
      const rigEl = mountainRigRef.current;
      const charEls = wordmarkCharRefs.current.filter(
        (el): el is HTMLSpanElement => Boolean(el),
      );
      const periodEl = wordmarkPeriodRef.current;

      if (!stage || !curtainEl) {
        callbacksRef.current.beginIntroExit();
        callbacksRef.current.completeIntro();
        return;
      }

      const expandProxy = { progress: 0 };
      const sweepProxy = { progress: 0 };

      masterExitTl = gsap.timeline({
        onComplete: () => {
          if (!cancelled) {
            callbacksRef.current.completeIntro();
          }
        },
      });

      // FRAME 04: Hold crisp 100% for a clean architectural beat, then glide digits vertically out through masks
      if (activeDigitSlots.length > 0) {
        masterExitTl.to(
          activeDigitSlots,
          {
            yPercent: -118,
            opacity: 0,
            duration: 0.42,
            stagger: 0.045,
            ease: MOTION_EASE.inOut,
          },
          0.16,
        );
      }

      if (statusRef.current) {
        masterExitTl.to(
          statusRef.current,
          { opacity: 0, y: -6, duration: 0.24, ease: MOTION_EASE.exit },
          0.22,
        );
      }

      // FRAME 04: Staggered character mask reveal of ERERTECH wordmark
      if (charEls.length > 0) {
        masterExitTl.fromTo(
          charEls,
          { yPercent: 118, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.48,
            stagger: 0.032,
            ease: MOTION_EASE.expo,
          },
          0.32,
        );
      }

      // FRAME 04: Signature orange full stop snaps cleanly after final H
      if (periodEl) {
        masterExitTl.fromTo(
          periodEl,
          { scale: 0, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration: 0.26,
            ease: 'back.out(2.4)',
          },
          0.64,
        );
      }

      // FRAME 05: After a poised beat showing full peaks + ERERTECH., expand twin-peak symbol beyond viewport
      if (rigEl) {
        masterExitTl.fromTo(
          rigEl,
          { scale: 1.055, y: -8 },
          {
            scale: 7.6,
            y: -28,
            opacity: 0.14,
            duration: 0.62,
            ease: 'expo.in',
          },
          1.02,
        );
      }

      if (topBarRef.current) {
        masterExitTl.to(
          topBarRef.current,
          { opacity: 0, y: -12, duration: 0.28, ease: MOTION_EASE.exit },
          1.02,
        );
      }
      if (charEls.length > 0 || periodEl) {
        masterExitTl.to(
          [...charEls, ...(periodEl ? [periodEl] : [])],
          {
            yPercent: -112,
            opacity: 0,
            duration: 0.3,
            stagger: 0.015,
            ease: MOTION_EASE.exit,
          },
          1.04,
        );
      }

      // FRAME 05: Orange geometric transition layer rises from ErerTech twin-peak silhouette to fill screen
      masterExitTl.set(
        curtainEl,
        {
          autoAlpha: 1,
          clipPath: buildMountainExpansionClipPath(0),
        },
        1.08,
      );

      masterExitTl.to(
        expandProxy,
        {
          progress: 1,
          duration: 0.44,
          ease: MOTION_EASE.inOut,
          onUpdate: () => {
            curtainEl.style.clipPath = buildMountainExpansionClipPath(
              expandProxy.progress,
            );
          },
        },
        1.08,
      );

      // Expose live homepage directly behind the full-screen orange plane
      masterExitTl.add(() => {
        if (!cancelled) {
          gsap.set(stage, { autoAlpha: 0 });
        }
      }, 1.52);

      // FRAME 05 -> 06: Orange geometric layer sweeps upward along a twin-peak horizon edge
      masterExitTl.to(
        sweepProxy,
        {
          progress: 1,
          duration: 0.6,
          ease: MOTION_EASE.expo,
          onUpdate: () => {
            curtainEl.style.clipPath = buildMountainSweepOutClipPath(
              sweepProxy.progress,
            );
          },
        },
        1.54,
      );

      // FRAME 06: Before orange sweep exits completely, trigger live Hero, Nav, ScrollIndicator & DigitalPeaks
      masterExitTl.add(() => {
        if (!cancelled) {
          callbacksRef.current.beginIntroExit();
        }
      }, 1.62);
    };

    // Main RAF loop for Frames 02–03: smooth interpolated readiness, stroke drawing, edge signals, scale shift
    const tick = (now: number) => {
      if (cancelled) return;
      const deltaMs = Math.max(1, now - lastTime);
      lastTime = now;
      const elapsedMs = now - startTime;

      const target = computeReadinessTarget({
        domReady,
        fontsReady,
        brandAssetReady,
        heroFrameReady,
        elapsedMs,
        failsafeMs: PRELOADER_FAILSAFE_MS,
      });

      currentProgress = stepPreloaderProgress(currentProgress, target, deltaMs);

      const frac = currentProgress / 100;
      const formatted = formatPreloaderPercent(currentProgress);
      const digits = splitPercentDigits(currentProgress);
      const status = getPreloaderStatusLabel(
        currentProgress,
        currentProgress < 10 ? 'initializing' : 'loading',
      );

      // Update 3-column vertical odometer digits
      updateDigitReels(digits);

      if (percentSrRef.current && percentSrRef.current.textContent !== formatted) {
        percentSrRef.current.textContent = formatted;
      }
      if (statusRef.current && statusRef.current.textContent !== status) {
        statusRef.current.textContent = status;
      }
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${frac.toFixed(4)})`;
      }

      // FRAME 02: Staggered twin-peak SVG stroke drawing (Peak 1 -> Peak 2 -> Contours -> Orange ridge)
      const p1Draw = Math.max(0, Math.min(1, frac / 0.64));
      const p2Draw = Math.max(0, Math.min(1, (frac - 0.2) / 0.66));
      const contourDraw = Math.max(0, Math.min(1, (frac - 0.34) / 0.58));
      const ridgeDraw = Math.max(0, Math.min(1, (frac - 0.14) / 0.82));

      if (peak1StrokeRef.current) {
        peak1StrokeRef.current.style.strokeDashoffset = `${(100 - p1Draw * 100).toFixed(2)}`;
      }
      if (peak2StrokeRef.current) {
        peak2StrokeRef.current.style.strokeDashoffset = `${(100 - p2Draw * 100).toFixed(2)}`;
      }
      if (contourStrokeRef.current) {
        contourStrokeRef.current.style.strokeDashoffset = `${(100 - contourDraw * 100).toFixed(2)}`;
      }
      if (signalRidgeRef.current) {
        signalRidgeRef.current.style.strokeDashoffset = `${(100 - ridgeDraw * 100).toFixed(2)}`;
      }

      // FRAME 02: Orange edge signals gliding along the mountain ridges
      const pulsePhase1 = (elapsedMs * 0.00058) % 1;
      const pulsePhase2 = (elapsedMs * 0.00046 + 0.5) % 1;

      if (signalPulse1Ref.current) {
        const dashOffset = 100 - pulsePhase1 * 124;
        signalPulse1Ref.current.style.strokeDashoffset = `${dashOffset.toFixed(2)}`;
        signalPulse1Ref.current.style.opacity = frac > 0.12 ? '0.95' : '0';
      }
      if (signalPulse2Ref.current) {
        const dashOffset = 100 - pulsePhase2 * 124;
        signalPulse2Ref.current.style.strokeDashoffset = `${dashOffset.toFixed(2)}`;
        signalPulse2Ref.current.style.opacity = frac > 0.28 ? '0.7' : '0';
      }

      if (signalNode1Ref.current) {
        const pt = samplePolyline2D(geometry.ridgePoints, Math.min(pulsePhase1, ridgeDraw));
        signalNode1Ref.current.setAttribute('x', (pt.x - 3).toFixed(1));
        signalNode1Ref.current.setAttribute('y', (pt.y - 3).toFixed(1));
        signalNode1Ref.current.style.opacity = frac > 0.15 ? '1' : '0';
      }
      if (signalNode2Ref.current) {
        const pt = samplePolyline2D(geometry.innerFlankPoints, Math.min(pulsePhase2, p2Draw));
        signalNode2Ref.current.setAttribute('x', (pt.x - 2.5).toFixed(1));
        signalNode2Ref.current.setAttribute('y', (pt.y - 2.5).toFixed(1));
        signalNode2Ref.current.style.opacity = frac > 0.35 ? '0.9' : '0';
      }

      // FRAME 03: As critical assets resolve and approach 100%, reveal full geometry,
      // clarify official ErerTech twin-peak silhouette, and execute subtle composition shift
      const convergenceT = Math.max(0, Math.min(1, (frac - 0.68) / 0.32));
      if (mountainRigRef.current) {
        const scale = 1 + convergenceT * 0.055;
        const shiftY = -convergenceT * 8;
        mountainRigRef.current.style.transform = `translate3d(0, ${shiftY.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
      }
      if (apexNodesRef.current) {
        apexNodesRef.current.style.opacity = `${(0.2 + convergenceT * 0.8).toFixed(3)}`;
      }
      if (officialMarkRef.current) {
        officialMarkRef.current.style.opacity = `${(convergenceT * 0.16).toFixed(3)}`;
      }

      // Only complete once real readiness target is 100 AND smooth progress reaches 100
      if (target >= 100 && currentProgress >= 99.85) {
        updateDigitReels([1, 0, 0], true);
        if (percentSrRef.current) percentSrRef.current.textContent = '100';
        if (statusRef.current) statusRef.current.textContent = 'READY';
        if (progressBarRef.current) progressBarRef.current.style.transform = 'scaleX(1)';
        if (peak1StrokeRef.current) peak1StrokeRef.current.style.strokeDashoffset = '0';
        if (peak2StrokeRef.current) peak2StrokeRef.current.style.strokeDashoffset = '0';
        if (contourStrokeRef.current) contourStrokeRef.current.style.strokeDashoffset = '0';
        if (signalRidgeRef.current) signalRidgeRef.current.style.strokeDashoffset = '0';
        runMasterExitSequence();
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      window.cancelAnimationFrame(heroPaintRaf);
      window.clearTimeout(failsafeTimer);
      window.clearTimeout(hardUnlockTimer);
      document.removeEventListener('DOMContentLoaded', onDomReady);
      entryTl?.kill();
      masterExitTl?.kill();
    };
  }, [geometry]);

  const officialSymbolSrc =
    resolvedTheme === 'dark'
      ? BRAND_ASSETS.symbolWhite
      : BRAND_ASSETS.symbolBlack;

  return (
    <div
      ref={rootRef}
      role="status"
      aria-live="polite"
      aria-label="Loading ErerTech experience"
      data-testid="preloader"
      data-intro-phase={introPhase}
      className="fixed inset-0 z-[100] overflow-hidden select-none"
    >
      {/* Theme-aware primary studio stage (Frames 01–04) */}
      <div
        ref={stageContentRef}
        className="absolute inset-0 flex flex-col justify-between bg-[var(--background)] text-[var(--foreground)] erer-container py-6 sm:py-9"
      >
        {/* FRAME 01: Upper-left brand identity & upper-right location label */}
        <div ref={topBarRef} className="relative pb-4">
          <div className="flex items-center justify-between gap-4">
            {/* Upper-left brand mark + wordmark */}
            <div className="overflow-hidden">
              <div
                data-frame1-reveal
                className="inline-flex items-center gap-3 will-change-transform"
              >
                <img
                  src={officialSymbolSrc}
                  alt=""
                  aria-hidden="true"
                  width={26}
                  height={20}
                  className="h-5 w-auto object-contain select-none"
                />
                <span className="font-display text-sm sm:text-base tracking-[0.2em] uppercase">
                  <strong className="font-bold">ERER</strong>
                  <span className="font-normal">TECH</span>
                </span>
              </div>
            </div>

            {/* Upper-right location label + subtle skip control */}
            <div className="flex items-center gap-4 sm:gap-6">
              <div className="overflow-hidden">
                <span
                  data-frame1-reveal
                  className="block type-tech text-[var(--muted)] will-change-transform"
                >
                  <span className="sm:hidden">{COMPANY_CONFIG.city}</span>
                  <span className="hidden sm:inline">
                    {COMPANY_CONFIG.city}, {COMPANY_CONFIG.country}
                  </span>
                  <span className="hidden md:inline text-[var(--accent)] mx-2">·</span>
                  <span className="hidden md:inline">{COMPANY_CONFIG.coordinates}</span>
                </span>
              </div>

              <button
                type="button"
                onClick={skipIntro}
                data-testid="skip-intro-btn"
                className="type-tech text-[var(--muted)] hover:text-[var(--accent-text)] transition-colors min-h-[36px] px-2 -mr-2 cursor-pointer"
              >
                Skip
              </button>
            </div>
          </div>

          <div
            ref={topRuleRef}
            aria-hidden="true"
            className="absolute bottom-0 inset-x-0 h-px bg-[var(--border)] will-change-transform"
          />
        </div>

        {/* FRAMES 02, 03 & 05: Official ErerTech twin-peak geometric SVG rig + expanding aperture */}
        <div className="relative flex-1 flex items-center justify-center py-4 sm:py-6">
          <div
            ref={mountainRigRef}
            className="relative w-full max-w-[300px] sm:max-w-[420px] lg:max-w-[500px] aspect-[520/360] flex items-center justify-center will-change-transform"
            style={{ transformOrigin: '50% 48%' }}
          >
            {/* Official transparent ErerTech mountain mark clarifying subtly in geometric registration on Frame 03 */}
            <img
              ref={officialMarkRef}
              src={officialSymbolSrc}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 m-auto w-[82%] h-[80%] object-contain opacity-0 transition-none"
            />

            <svg
              viewBox={`0 0 ${geometry.w} ${geometry.h}`}
              fill="none"
              aria-hidden="true"
              className="relative z-10 w-full h-full overflow-visible"
            >
              {/* Architectural datum horizon & vertical summit alignment axes */}
              <line
                x1="20"
                y1={geometry.p1L.y}
                x2={geometry.w - 20}
                y2={geometry.p1L.y}
                stroke="currentColor"
                strokeOpacity="0.14"
                strokeWidth="1"
              />
              <line
                x1={geometry.p1A.x}
                y1={geometry.p1A.y - 20}
                x2={geometry.p1A.x}
                y2={geometry.p1L.y + 10}
                stroke="currentColor"
                strokeOpacity="0.08"
                strokeWidth="1"
                strokeDasharray="3 5"
              />
              <line
                x1={geometry.p2A.x}
                y1={geometry.p2A.y - 20}
                x2={geometry.p2A.x}
                y2={geometry.p1L.y + 10}
                stroke="currentColor"
                strokeOpacity="0.08"
                strokeWidth="1"
                strokeDasharray="3 5"
              />

              {/* Faint drafting ghost silhouette */}
              <path
                d={`${geometry.peak1Path} ${geometry.peak2Path}`}
                stroke="currentColor"
                strokeOpacity="0.1"
                strokeWidth="1"
              />

              {/* Architectural elevation contour lines */}
              <path
                ref={contourStrokeRef}
                d={geometry.contourPath}
                stroke="currentColor"
                strokeOpacity="0.28"
                strokeWidth="1"
                pathLength={100}
                style={{ strokeDasharray: 100, strokeDashoffset: 100 }}
              />

              {/* Peak 1 primary stroke-dasharray/dashoffset draw */}
              <path
                ref={peak1StrokeRef}
                d={geometry.peak1Path}
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinejoin="miter"
                pathLength={100}
                style={{ strokeDasharray: 100, strokeDashoffset: 100 }}
              />

              {/* Peak 2 interlocking stroke-dasharray/dashoffset draw */}
              <path
                ref={peak2StrokeRef}
                d={geometry.peak2Path}
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinejoin="miter"
                pathLength={100}
                style={{ strokeDasharray: 100, strokeDashoffset: 100 }}
              />

              {/* Continuous orange summit ridge trace */}
              <path
                ref={signalRidgeRef}
                d={geometry.signalRidgePath}
                stroke="var(--accent)"
                strokeOpacity="0.55"
                strokeWidth="1.6"
                strokeLinejoin="miter"
                pathLength={100}
                style={{ strokeDasharray: 100, strokeDashoffset: 100 }}
              />

              {/* Moving orange signal packets gliding along selected geometric edges */}
              <path
                ref={signalPulse1Ref}
                d={geometry.signalRidgePath}
                stroke="var(--accent)"
                strokeWidth="2.8"
                strokeLinecap="square"
                strokeLinejoin="miter"
                pathLength={100}
                style={{
                  strokeDasharray: '14 86',
                  strokeDashoffset: 100,
                  opacity: 0,
                }}
              />
              <path
                ref={signalPulse2Ref}
                d={geometry.signalFlankPath}
                stroke="var(--accent)"
                strokeWidth="1.8"
                strokeLinecap="square"
                strokeLinejoin="miter"
                pathLength={100}
                style={{
                  strokeDasharray: '10 90',
                  strokeDashoffset: 100,
                  opacity: 0,
                }}
              />

              {/* Traveling precision signal markers along peak edges */}
              <rect
                ref={signalNode1Ref}
                x={geometry.p1L.x - 3}
                y={geometry.p1L.y - 3}
                width="6"
                height="6"
                fill="var(--accent)"
                style={{ opacity: 0 }}
              />
              <rect
                ref={signalNode2Ref}
                x={geometry.p1R.x - 2.5}
                y={geometry.p1R.y - 2.5}
                width="5"
                height="5"
                fill="var(--accent)"
                style={{ opacity: 0 }}
              />

              {/* Summit & saddle registration vertices */}
              <g ref={apexNodesRef} style={{ opacity: 0.2 }}>
                <rect
                  x={geometry.p1A.x - 3.5}
                  y={geometry.p1A.y - 3.5}
                  width="7"
                  height="7"
                  fill="var(--accent)"
                />
                <rect
                  x={geometry.p2A.x - 3.5}
                  y={geometry.p2A.y - 3.5}
                  width="7"
                  height="7"
                  fill="var(--accent)"
                />
                <rect
                  x={geometry.s.x - 3}
                  y={geometry.s.y - 3}
                  width="6"
                  height="6"
                  fill="currentColor"
                />
              </g>
            </svg>
          </div>
        </div>

        {/* FRAMES 01, 02 & 04: Oversized 3-column rolling percentage + staggered ERERTECH. wordmark */}
        <div className="space-y-4">
          <div className="relative flex flex-col sm:flex-row sm:items-end justify-between gap-4 min-h-[6rem] sm:min-h-[10.5rem]">
            {/* Accessible numeric readout for screen readers & tests */}
            <span
              ref={percentSrRef}
              data-testid="preloader-percent"
              className="sr-only"
            >
              000
            </span>

            {/* FRAME 01 & 02: Oversized masked 3-digit vertical odometer (strict 1.12em cell height prevents neighbor peek) */}
            <div
              ref={digitWrapRef}
              aria-hidden="true"
              className="relative flex items-start type-preloader-num !leading-[1.12] text-[var(--foreground)] select-none"
            >
              {/* Hundreds reel (0..1) */}
              <span className="inline-block overflow-hidden h-[1.12em]">
                <span
                  ref={(el) => {
                    digitSlotRefs.current[0] = el;
                  }}
                  className="block h-[1.12em] overflow-hidden will-change-transform"
                >
                  <span
                    ref={reelHundredsRef}
                    className="flex flex-col will-change-transform"
                  >
                    {DIGITS_0_TO_1.map((d) => (
                      <span
                        key={d}
                        className="flex items-center justify-center h-[1.12em] w-[0.65em] shrink-0 leading-none"
                      >
                        {d}
                      </span>
                    ))}
                  </span>
                </span>
              </span>

              {/* Tens reel (0..9) */}
              <span className="inline-block overflow-hidden h-[1.12em]">
                <span
                  ref={(el) => {
                    digitSlotRefs.current[1] = el;
                  }}
                  className="block h-[1.12em] overflow-hidden will-change-transform"
                >
                  <span
                    ref={reelTensRef}
                    className="flex flex-col will-change-transform"
                  >
                    {DIGITS_0_TO_9.map((d) => (
                      <span
                        key={d}
                        className="flex items-center justify-center h-[1.12em] w-[0.65em] shrink-0 leading-none"
                      >
                        {d}
                      </span>
                    ))}
                  </span>
                </span>
              </span>

              {/* Ones reel (0..9) */}
              <span className="inline-block overflow-hidden h-[1.12em]">
                <span
                  ref={(el) => {
                    digitSlotRefs.current[2] = el;
                  }}
                  className="block h-[1.12em] overflow-hidden will-change-transform"
                >
                  <span
                    ref={reelOnesRef}
                    className="flex flex-col will-change-transform"
                  >
                    {DIGITS_0_TO_9.map((d) => (
                      <span
                        key={d}
                        className="flex items-center justify-center h-[1.12em] w-[0.65em] shrink-0 leading-none"
                      >
                        {d}
                      </span>
                    ))}
                  </span>
                </span>
              </span>

              {/* Crisp architectural percentage unit with generous breathing room */}
              <span className="inline-block overflow-hidden ml-2 sm:ml-3 mt-[0.16em] px-1.5 py-1 tracking-normal">
                <span
                  ref={(el) => {
                    digitSlotRefs.current[3] = el;
                  }}
                  className="block font-mono-tech text-[0.22em] font-medium tracking-normal text-[var(--accent)] leading-none will-change-transform"
                >
                  %
                </span>
              </span>
            </div>

            {/* FRAME 04: Staggered character mask ERERTECH wordmark + signature orange full stop */}
            <div className="flex flex-col sm:items-end gap-2 pb-1 sm:pb-3">
              <div
                data-testid="preloader-wordmark"
                className="inline-flex items-baseline font-display text-3xl sm:text-5xl lg:text-6xl tracking-[0.12em] uppercase leading-none"
              >
                {WORDMARK_CHARS.map((item, idx) => (
                  <span
                    key={`${item.char}-${idx}`}
                    className="inline-block overflow-hidden py-[0.04em]"
                  >
                    <span
                      ref={(el) => {
                        wordmarkCharRefs.current[idx] = el;
                      }}
                      className={`inline-block opacity-0 will-change-transform ${
                        item.bold ? 'font-bold' : 'font-normal'
                      }`}
                    >
                      {item.char}
                    </span>
                  </span>
                ))}
                <span
                  ref={wordmarkPeriodRef}
                  data-testid="preloader-orange-dot"
                  className="inline-block text-[var(--accent)] font-bold opacity-0 origin-bottom will-change-transform"
                >
                  .
                </span>
              </div>

              <span
                ref={statusRef}
                className="type-tech text-[var(--muted)]"
              >
                INITIALIZING
              </span>
            </div>
          </div>

          {/* Minimal 2px architectural progress hairline */}
          <div className="relative h-[2px] w-full bg-[var(--border)] overflow-hidden">
            <div
              ref={progressBarRef}
              className="absolute inset-0 bg-[var(--accent)] origin-left will-change-transform"
              style={{ transform: 'scaleX(0)' }}
            />
          </div>
        </div>
      </div>

      {/* FRAME 05: Full-screen orange geometric transition layer (twin-peak expansion + upward sweep) */}
      <div
        ref={curtainRef}
        aria-hidden="true"
        data-testid="preloader-orange-curtain"
        className="fixed inset-0 bg-[var(--accent)] invisible opacity-0 will-change-[clip-path,opacity] pointer-events-none"
      />
    </div>
  );
}
