import { Suspense, lazy, useEffect, useRef } from 'react';
import { COMPANY_CONFIG } from '../../config/company';
import { useTheme } from '../../hooks/useTheme';
import { useAddisAbabaTime, usePrefersReducedMotion } from '../../hooks/useUtilities';
import { LOGO_LANDMARKS_2D, logoToSvg } from '../../lib/digitalPeaksGeometry';
import { ensureGsapRegistered, gsap } from '../../lib/gsap';
import { MOTION_DURATION, MOTION_EASE, MOTION_STAGGER } from '../../lib/motion';
import { useExperience } from '../experience/ExperienceProvider';
import { DigitalPeaksFallbackSvg } from '../graphics/DigitalPeaksFallbackSvg';
import { InteractiveLink, MagneticButton, ScrollIndicator } from '../ui/MotionPrimitives';

const DigitalPeaks = lazy(() => import('../graphics/DigitalPeaks'));

/**
 * Miniature synchronized geometric ErerTech twin-peak brand trace.
 */
function ErerTechBrandTrace() {
  const p1L = logoToSvg(LOGO_LANDMARKS_2D.p1LeftBase, 56, 40, 4, 4);
  const p1A = logoToSvg(LOGO_LANDMARKS_2D.p1Apex, 56, 40, 4, 4);
  const p1R = logoToSvg(LOGO_LANDMARKS_2D.p1RightBase, 56, 40, 4, 4);
  const s = logoToSvg(LOGO_LANDMARKS_2D.saddle, 56, 40, 4, 4);
  const p2A = logoToSvg(LOGO_LANDMARKS_2D.p2Apex, 56, 40, 4, 4);
  const p2R = logoToSvg(LOGO_LANDMARKS_2D.p2RightBase, 56, 40, 4, 4);

  return (
    <svg
      viewBox="0 0 56 40"
      fill="none"
      aria-hidden="true"
      className="w-7 h-5 shrink-0 text-[var(--foreground)]"
    >
      <polyline
        data-brand-stroke
        points={`${p1L.x},${p1L.y} ${p1A.x},${p1A.y} ${p1R.x},${p1R.y}`}
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="square"
        strokeLinejoin="miter"
        pathLength={100}
      />
      <polyline
        data-brand-stroke
        points={`${s.x},${s.y} ${p2A.x},${p2A.y} ${p2R.x},${p2R.y}`}
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="square"
        strokeLinejoin="miter"
        pathLength={100}
      />
      <polyline
        data-brand-accent-stroke
        points={`${p1A.x},${p1A.y} ${s.x},${s.y} ${p2A.x},${p2A.y}`}
        stroke="var(--accent)"
        strokeWidth="2"
        strokeLinecap="square"
        strokeLinejoin="miter"
        pathLength={100}
      />
    </svg>
  );
}

/**
 * Immersive Cinematic Hero Section — Act 01 (Introduction).
 *
 * - Full-viewport (100svh) editorial composition with monumental offset 3-line
 *   typography: WE ENGINEER (left) / WHAT'S (center) / NEXT. (right, orange dot).
 * - Unboxed full-bleed DigitalPeaks interactive 3D twin-peak mountain canvas
 *   layered subtly into the hero field with atmospheric edge breathing room.
 * - Coordinated directly with ExperienceProvider's Stage E reveal so the
 *   staggered entrance fires cleanly as the first-load preloader curtain lifts.
 */
export function HeroSection() {
  const containerRef = useRef<HTMLElement | null>(null);
  const hasAnimatedRef = useRef(false);
  const { resolvedTheme } = useTheme();
  const addisTime = useAddisAbabaTime();
  const prefersReducedMotion = usePrefersReducedMotion();
  const { isHeroReady } = useExperience();

  useEffect(() => {
    if (!isHeroReady || hasAnimatedRef.current || !containerRef.current) return;
    hasAnimatedRef.current = true;

    if (prefersReducedMotion) return;

    ensureGsapRegistered();
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: MOTION_EASE.expo } });

      tl.fromTo(
        '[data-brand-stroke]',
        { strokeDasharray: 100, strokeDashoffset: 100 },
        { strokeDashoffset: 0, duration: MOTION_DURATION.section, stagger: 0.1 },
        0.04,
      )
        .fromTo(
          '[data-brand-accent-stroke]',
          { strokeDasharray: 100, strokeDashoffset: 100 },
          { strokeDashoffset: 0, duration: MOTION_DURATION.reveal },
          0.28,
        )
        .fromTo(
          '[data-hero-line]',
          { yPercent: 112, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.92,
            stagger: MOTION_STAGGER.heroLine,
            clearProps: 'transform,opacity',
          },
          0.08,
        )
        .fromTo(
          '[data-hero-reveal]',
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.72,
            stagger: 0.08,
            ease: MOTION_EASE.primary,
            clearProps: 'transform,opacity',
          },
          0.32,
        )
        .fromTo(
          '[data-hero-peaks]',
          { opacity: 0, scale: 1.03 },
          {
            opacity: 1,
            scale: 1,
            duration: 1.15,
            ease: MOTION_EASE.smooth,
            clearProps: 'transform,opacity',
          },
          0.14,
        )
        .fromTo(
          '[data-hero-rule]',
          { scaleX: 0, transformOrigin: 'left center' },
          {
            scaleX: 1,
            duration: 0.85,
            ease: MOTION_EASE.smooth,
            clearProps: 'transform',
          },
          0.42,
        );
    }, containerRef);

    return () => ctx.revert();
  }, [isHeroReady, prefersReducedMotion]);

  const scrollToStudio = () => {
    const target = document.getElementById('studio-intro');
    if (target) {
      target.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  };

  return (
    <section
      ref={containerRef}
      aria-labelledby="hero-heading"
      className="relative -mt-[calc(72px+env(safe-area-inset-top))] sm:-mt-[calc(80px+env(safe-area-inset-top))] min-h-[100svh] flex flex-col justify-between overflow-x-clip bg-[var(--background)]"
    >
      {/* Integrated unboxed full-bleed DigitalPeaks atmospheric architectural layer */}
      <div
        data-hero-peaks
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden flex items-center justify-center"
      >
        <div className="w-full h-full max-w-[1440px] mx-auto opacity-[0.4] dark:opacity-[0.5] sm:opacity-[0.5] dark:sm:opacity-[0.58] translate-y-4 sm:translate-y-4">
          <Suspense
            fallback={
              <div className="w-full h-full">
                <DigitalPeaksFallbackSvg isDark={resolvedTheme === 'dark'} ambient />
              </div>
            }
          >
            <DigitalPeaks ambient className="min-h-full" />
          </Suspense>
        </div>

        {/* Subtle perimeter vignette so oversized editorial typography retains tack-sharp contrast */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, var(--background) 0%, transparent 18%, transparent 74%, var(--background) 100%)',
          }}
        />
      </div>

      {/* Main cinematic hero canvas */}
      <div className="relative z-10 erer-container flex-1 flex flex-col justify-between pt-[84px] sm:pt-[112px] pb-6 sm:pb-9">
        {/* Top editorial index strip */}
        <div
          data-hero-reveal
          className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)]/75 pb-3.5 sm:pb-4"
        >
          <div className="inline-flex items-center gap-3">
            <ErerTechBrandTrace />
            <span className="w-px h-3.5 bg-[var(--border)]" aria-hidden="true" />
            <span className="type-tech text-[var(--muted)]">
              DIGITAL ENGINEERING STUDIO
            </span>
          </div>

          <div className="hidden sm:flex items-center gap-4 type-tech text-[var(--muted)]">
            <span>01 / INTRODUCTION</span>
            <span className="text-[var(--accent)]" aria-hidden="true">
              ·
            </span>
            <span>{COMPANY_CONFIG.coordinates}</span>
          </div>
        </div>

        {/* Centerpiece: Oversized offset 3-line architectural display headline */}
        <div className="my-auto py-4 sm:py-10 lg:py-12">
          <h1
            id="hero-heading"
            className="type-hero-cinema uppercase text-[var(--foreground)] select-none"
          >
            {/* Line 1: Left-aligned */}
            <span className="block overflow-hidden py-[0.04em] -my-[0.04em] text-left">
              <span data-hero-line className="block will-change-transform">
                WE ENGINEER
              </span>
            </span>

            {/* Line 2: Centrally offset */}
            <span className="block overflow-hidden py-[0.04em] -my-[0.04em] text-left sm:text-center lg:pl-[4vw]">
              <span data-hero-line className="block will-change-transform">
                WHAT&apos;S
              </span>
            </span>

            {/* Line 3: Right-aligned with signature orange period */}
            <span className="block overflow-hidden py-[0.04em] -my-[0.04em] text-left sm:text-right">
              <span data-hero-line className="block will-change-transform">
                NEXT<span className="text-[var(--accent)]">.</span>
              </span>
            </span>
          </h1>
        </div>

        {/* Lower architectural band: concise studio copy, magnetic CTAs, Addis Ababa metadata & ScrollIndicator */}
        <div className="space-y-6">
          <div
            data-hero-rule
            aria-hidden="true"
            className="h-px w-full bg-[var(--border)]"
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-end">
            <div data-hero-reveal className="lg:col-span-5 space-y-5">
              <p className="type-body-lg text-[var(--text)] max-w-[33rem]">
                An independent software engineering and digital technology studio based in{' '}
                {COMPANY_CONFIG.city}, {COMPANY_CONFIG.country}.
              </p>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                <MagneticButton
                  to="/start-project"
                  variant="accent"
                  cursor="contact"
                  icon="up-right"
                >
                  Start a project
                </MagneticButton>

                <InteractiveLink to="/work" icon="up-right" cursor="link">
                  Explore our work
                </InteractiveLink>
              </div>
            </div>

            <div
              data-hero-reveal
              className="lg:col-span-7 flex flex-wrap sm:flex-nowrap items-center justify-between lg:justify-end gap-x-10 gap-y-4 pt-2 lg:pt-0"
            >
              <div className="flex flex-wrap items-center gap-x-6 gap-y-1.5 type-tech text-[var(--muted)]">
                <span>
                  {COMPANY_CONFIG.city.toUpperCase()}, {COMPANY_CONFIG.country.toUpperCase()}
                </span>
                <span className="text-[var(--foreground)]/85">{addisTime}</span>
              </div>

              <ScrollIndicator onClick={scrollToStudio} label="Scroll to explore" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
