import { useEffect, useMemo, useRef } from 'react';
import { BRAND_ASSETS, COMPANY_CONFIG } from '../../config/company';
import { LOGO_LANDMARKS_2D, logoToSvg } from '../../lib/digitalPeaksGeometry';
import {
  buildMountainExpansionClipPath,
  computeReadinessTarget,
  formatPreloaderPercent,
  getPreloaderStatusLabel,
  PRELOADER_FAILSAFE_MS,
  stepPreloaderProgress,
} from '../../lib/experience';
import { ensureGsapRegistered, gsap } from '../../lib/gsap';
import { MOTION_EASE } from '../../lib/motion';
import { useTheme } from '../../hooks/useTheme';
import { useExperience } from './ExperienceProvider';

/**
 * Cinematic First-Load Preloader for ErerTech.
 *
 * Implements the 5-stage architectural intro sequence:
 * - Stage A (Initialization): Theme-aware viewport with restrained top technical markers.
 * - Stage B (Formation): Real asset/font readiness tracked via RAF-damped 000 -> 100
 *   tabular numeral counter, twin-peak mountain SVG stroke drawing, and orange hairline.
 * - Stage C (Completion): Masked ERERTECH wordmark + orange period reveal at 100%.
 * - Stage D (Transition): Oversized numeral masks away while an angular orange mountain
 *   curtain expands from the ErerTech twin-peak silhouette and sweeps up off-screen.
 * - Stage E (Website Reveal): Hands off cleanly to HeroSection & unlocks scrolling.
 *
 * Bypasses automatically for `prefers-reduced-motion`, returning session visitors,
 * or `?autostart=1`, and provides an accessible "Skip intro" control at all times.
 */
export function Preloader() {
  const { introPhase, beginIntroExit, completeIntro, skipIntro } = useExperience();
  const { resolvedTheme } = useTheme();

  if (introPhase === 'ready') {
    return null;
  }

  return (
    <PreloaderStage
      resolvedTheme={resolvedTheme}
      beginIntroExit={beginIntroExit}
      completeIntro={completeIntro}
      skipIntro={skipIntro}
    />
  );
}

interface PreloaderStageProps {
  resolvedTheme: 'light' | 'dark';
  beginIntroExit: () => void;
  completeIntro: () => void;
  skipIntro: () => void;
}

function PreloaderStage({
  resolvedTheme,
  beginIntroExit,
  completeIntro,
  skipIntro,
}: PreloaderStageProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const stageContentRef = useRef<HTMLDivElement | null>(null);
  const numRef = useRef<HTMLSpanElement | null>(null);
  const statusRef = useRef<HTMLSpanElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const peakOutlineRef = useRef<SVGPathElement | null>(null);
  const peakSignalRef = useRef<SVGPathElement | null>(null);
  const wordmarkRef = useRef<HTMLSpanElement | null>(null);
  const wordmarkPeriodRef = useRef<HTMLSpanElement | null>(null);
  const curtainRef = useRef<HTMLDivElement | null>(null);
  const hasTriggeredExitRef = useRef(false);

  const callbacksRef = useRef({ beginIntroExit, completeIntro });
  callbacksRef.current = { beginIntroExit, completeIntro };
  const initialThemeRef = useRef(resolvedTheme);

  // Exact twin-peak mountain SVG geometry derived from LOGO_LANDMARKS_2D
  const geometry = useMemo(() => {
    const w = 480;
    const h = 340;
    const m = (pt: { readonly x: number; readonly y: number }) =>
      logoToSvg(pt, w, h, 44, 34);

    const p1L = m(LOGO_LANDMARKS_2D.p1LeftBase);
    const p1A = m(LOGO_LANDMARKS_2D.p1Apex);
    const p1I = m(LOGO_LANDMARKS_2D.p1InnerApex);
    const p1R = m(LOGO_LANDMARKS_2D.p1RightBase);
    const s = m(LOGO_LANDMARKS_2D.saddle);
    const p2A = m(LOGO_LANDMARKS_2D.p2Apex);
    const p2I = m(LOGO_LANDMARKS_2D.p2InnerApex);
    const p2R = m(LOGO_LANDMARKS_2D.p2RightBase);

    // Primary twin-peak chevron silhouette matching official brand mark
    const primaryPath = [
      `M ${p1L.x} ${p1L.y}`,
      `L ${p1A.x} ${p1A.y}`,
      `L ${p1R.x} ${p1R.y}`,
      `L ${p1I.x} ${p1I.y}`,
      `Z`,
      `M ${s.x} ${s.y}`,
      `L ${p2A.x} ${p2A.y}`,
      `L ${p2R.x} ${p2R.y}`,
      `L ${p2I.x} ${p2I.y}`,
      `Z`,
    ].join(' ');

    // Orange ridge signal trace across both summits
    const signalPath = `M ${p1L.x} ${p1L.y} L ${p1A.x} ${p1A.y} L ${s.x} ${s.y} L ${p2A.x} ${p2A.y} L ${p2R.x} ${p2R.y}`;

    return {
      w,
      h,
      primaryPath,
      signalPath,
      p1A,
      p2A,
      s,
      p1L,
      p2R,
    };
  }, []);

  useEffect(() => {
    ensureGsapRegistered();

    let cancelled = false;
    let rafId = 0;
    let exitTl: gsap.core.Timeline | null = null;
    const startTime = performance.now();
    let lastTime = startTime;
    let currentProgress = 0;
    let fontsReady = false;
    let brandAssetReady = false;

    // Track real document fonts readiness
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

    // Track real official logo PNG preload
    const preloadSrc =
      initialThemeRef.current === 'dark'
        ? BRAND_ASSETS.symbolWhite
        : BRAND_ASSETS.symbolBlack;
    const img = new Image();
    const markAssetDone = () => {
      brandAssetReady = true;
    };
    img.onload = markAssetDone;
    img.onerror = markAssetDone;
    img.src = preloadSrc;
    if (img.complete) {
      brandAssetReady = true;
    }

    // Hard failsafe ensures the preloader can never hang even in degraded networks
    const failsafeTimer = window.setTimeout(() => {
      fontsReady = true;
      brandAssetReady = true;
    }, PRELOADER_FAILSAFE_MS);

    const runExitSequence = () => {
      if (cancelled || hasTriggeredExitRef.current) return;
      hasTriggeredExitRef.current = true;

      const stage = stageContentRef.current;
      const numEl = numRef.current;
      const wordmarkEl = wordmarkRef.current;
      const periodEl = wordmarkPeriodRef.current;
      const curtainEl = curtainRef.current;

      if (!stage || !curtainEl) {
        callbacksRef.current.beginIntroExit();
        callbacksRef.current.completeIntro();
        return;
      }

      const morphProxy = { progress: 0 };

      exitTl = gsap.timeline({
        onComplete: () => {
          if (!cancelled) {
            callbacksRef.current.completeIntro();
          }
        },
      });

      // Stage C: Reveal ERERTECH wordmark via vertical mask, orange period snapping last
      if (wordmarkEl) {
        exitTl.fromTo(
          wordmarkEl,
          { yPercent: 105, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.34, ease: MOTION_EASE.expo },
          0,
        );
      }

      if (periodEl) {
        exitTl.fromTo(
          periodEl,
          { scale: 0, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.22, ease: 'back.out(2.2)' },
          0.22,
        );
      }

      // Stage D: Mask numeral out + expand angular twin-peak orange curtain across viewport
      if (numEl) {
        exitTl.to(
          numEl,
          { yPercent: 108, opacity: 0, duration: 0.36, ease: MOTION_EASE.exit },
          0.32,
        );
      }

      exitTl.set(
        curtainEl,
        {
          autoAlpha: 1,
          yPercent: 0,
          clipPath: buildMountainExpansionClipPath(0),
        },
        0.34,
      );

      exitTl.to(
        morphProxy,
        {
          progress: 1,
          duration: 0.44,
          ease: MOTION_EASE.inOut,
          onUpdate: () => {
            curtainEl.style.clipPath = buildMountainExpansionClipPath(morphProxy.progress);
          },
        },
        0.34,
      );

      // Hand off to Stage E (Hero reveal starts right as curtain prepares to lift)
      exitTl.add(() => {
        if (!cancelled) {
          gsap.set(stage, { autoAlpha: 0 });
          callbacksRef.current.beginIntroExit();
        }
      }, 0.78);

      // Lift full-bleed orange architectural curtain off the top edge to reveal Hero
      exitTl.to(
        curtainEl,
        {
          yPercent: -105,
          duration: 0.56,
          ease: MOTION_EASE.expo,
        },
        0.8,
      );
    };

    const tick = (now: number) => {
      if (cancelled) return;
      const deltaMs = Math.max(1, now - lastTime);
      lastTime = now;
      const elapsedMs = now - startTime;

      const target = computeReadinessTarget({
        mounted: true,
        fontsReady,
        brandAssetReady,
        elapsedMs,
        failsafeMs: PRELOADER_FAILSAFE_MS,
      });

      currentProgress = stepPreloaderProgress(currentProgress, target, deltaMs);

      const formatted = formatPreloaderPercent(currentProgress);
      const status = getPreloaderStatusLabel(currentProgress);
      const frac = currentProgress / 100;

      if (numRef.current && numRef.current.textContent !== formatted) {
        numRef.current.textContent = formatted;
      }
      if (statusRef.current && statusRef.current.textContent !== status) {
        statusRef.current.textContent = status;
      }
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${frac.toFixed(4)})`;
      }
      if (peakOutlineRef.current) {
        peakOutlineRef.current.style.strokeDashoffset = `${(100 - frac * 100).toFixed(2)}`;
      }
      if (peakSignalRef.current) {
        const signalFrac = Math.max(0, Math.min(1, (frac - 0.12) / 0.88));
        peakSignalRef.current.style.strokeDashoffset = `${(100 - signalFrac * 100).toFixed(2)}`;
      }

      if (currentProgress >= 99.8) {
        if (numRef.current) numRef.current.textContent = '100';
        if (statusRef.current) statusRef.current.textContent = 'READY';
        if (progressBarRef.current) progressBarRef.current.style.transform = 'scaleX(1)';
        if (peakOutlineRef.current) peakOutlineRef.current.style.strokeDashoffset = '0';
        if (peakSignalRef.current) peakSignalRef.current.style.strokeDashoffset = '0';
        runExitSequence();
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(failsafeTimer);
      exitTl?.kill();
    };
  }, []);

  return (
    <div
      ref={rootRef}
      role="status"
      aria-live="polite"
      aria-label="Loading ErerTech experience"
      data-testid="preloader"
      className="fixed inset-0 z-[100] overflow-hidden select-none"
    >
      {/* Theme-aware primary preloader stage */}
      <div
        ref={stageContentRef}
        className="absolute inset-0 flex flex-col justify-between bg-[var(--background)] text-[var(--foreground)] erer-container py-6 sm:py-9"
      >
        {/* Top architectural index bar */}
        <div className="flex items-center justify-between gap-4 border-b border-[var(--border)] pb-4">
          <span className="font-display text-sm sm:text-base tracking-[0.18em] uppercase">
            <strong className="font-bold">ERER</strong>
            <span className="font-normal">TECH</span>
          </span>

          <div className="flex items-center gap-4 sm:gap-6">
            <span className="hidden sm:inline type-tech text-[var(--muted)]">
              {COMPANY_CONFIG.city} / {COMPANY_CONFIG.country}
            </span>
            <button
              type="button"
              onClick={skipIntro}
              data-testid="skip-intro-btn"
              className="type-tech text-[var(--muted)] hover:text-[var(--accent-text)] transition-colors min-h-[36px] px-2 -mr-2 cursor-pointer"
            >
              Skip intro
            </button>
          </div>
        </div>

        {/* Center geometric ErerTech twin-peak SVG formation */}
        <div className="relative flex-1 flex items-center justify-center py-6">
          <svg
            viewBox={`0 0 ${geometry.w} ${geometry.h}`}
            fill="none"
            aria-hidden="true"
            className="w-full max-w-[300px] sm:max-w-[400px] lg:max-w-[460px] h-auto"
          >
            {/* Subtle architectural guide horizon */}
            <line
              x1="28"
              y1={geometry.p1L.y}
              x2={geometry.w - 28}
              y2={geometry.p1L.y}
              stroke="currentColor"
              strokeOpacity="0.14"
              strokeWidth="1"
            />
            <line
              x1={geometry.p1A.x}
              y1={geometry.p1A.y - 16}
              x2={geometry.p1A.x}
              y2={geometry.p1L.y + 8}
              stroke="currentColor"
              strokeOpacity="0.08"
              strokeWidth="1"
              strokeDasharray="3 5"
            />
            <line
              x1={geometry.p2A.x}
              y1={geometry.p2A.y - 16}
              x2={geometry.p2A.x}
              y2={geometry.p1L.y + 8}
              stroke="currentColor"
              strokeOpacity="0.08"
              strokeWidth="1"
              strokeDasharray="3 5"
            />

            {/* Ghost base silhouette */}
            <path
              d={geometry.primaryPath}
              stroke="currentColor"
              strokeOpacity="0.12"
              strokeWidth="1.2"
            />

            {/* Live animated twin-peak primary geometry stroke */}
            <path
              ref={peakOutlineRef}
              d={geometry.primaryPath}
              stroke="currentColor"
              strokeWidth="2"
              strokeLinejoin="miter"
              pathLength={100}
              style={{ strokeDasharray: 100, strokeDashoffset: 100 }}
            />

            {/* Orange architectural summit signal trace */}
            <path
              ref={peakSignalRef}
              d={geometry.signalPath}
              stroke="var(--accent)"
              strokeWidth="2.4"
              strokeLinecap="square"
              strokeLinejoin="miter"
              pathLength={100}
              style={{ strokeDasharray: 100, strokeDashoffset: 100 }}
            />

            {/* Precision apex vertices */}
            <circle cx={geometry.p1A.x} cy={geometry.p1A.y} r="3" fill="var(--accent)" />
            <circle cx={geometry.p2A.x} cy={geometry.p2A.y} r="3" fill="var(--accent)" />
            <rect
              x={geometry.s.x - 2.5}
              y={geometry.s.y - 2.5}
              width="5"
              height="5"
              fill="currentColor"
              fillOpacity="0.7"
            />
          </svg>
        </div>

        {/* Bottom monumental tabular percentage + masked completion wordmark */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            {/* Oversized masked tabular percentage */}
            <div className="overflow-hidden">
              <span
                ref={numRef}
                data-testid="preloader-percent"
                className="block type-preloader-num text-[var(--foreground)] leading-none will-change-transform"
              >
                000
              </span>
            </div>

            {/* Right status + Stage C wordmark completion */}
            <div className="flex flex-col sm:items-end gap-2 pb-1 sm:pb-3">
              <div className="overflow-hidden">
                <span
                  ref={wordmarkRef}
                  className="inline-flex items-baseline font-display text-2xl sm:text-4xl tracking-[0.16em] uppercase opacity-0 will-change-transform"
                >
                  <strong className="font-bold">ERER</strong>
                  <span className="font-normal">TECH</span>
                  <span
                    ref={wordmarkPeriodRef}
                    className="inline-block text-[var(--accent)] opacity-0 will-change-transform"
                  >
                    .
                  </span>
                </span>
              </div>

              <span
                ref={statusRef}
                className="type-tech text-[var(--muted)]"
              >
                LOADING EXPERIENCE
              </span>
            </div>
          </div>

          {/* Minimal 2px orange progress line */}
          <div className="relative h-[2px] w-full bg-[var(--border)] overflow-hidden">
            <div
              ref={progressBarRef}
              className="absolute inset-0 bg-[var(--accent)] origin-left will-change-transform"
              style={{ transform: 'scaleX(0)' }}
            />
          </div>
        </div>
      </div>

      {/* Stage D: Full-screen orange angular geometric mountain transition curtain */}
      <div
        ref={curtainRef}
        aria-hidden="true"
        className="fixed inset-0 bg-[var(--accent)] invisible opacity-0 will-change-transform pointer-events-none"
      />
    </div>
  );
}
