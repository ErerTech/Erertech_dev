import { useEffect, useMemo, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { ensureGsapRegistered, gsap, ScrollTrigger } from '../../lib/gsap';
import {
  buildMountainCrestGeometry,
  MOTION_DURATION,
  MOTION_EASE,
} from '../../lib/motion';
import { usePrefersReducedMotion } from '../../hooks/useUtilities';
import { useExperience } from '../experience/ExperienceProvider';

/**
 * Restrained orange geometric page transition inspired by the official
 * ErerTech twin-peak mountain symbol.
 *
 * - Never blocks initial page load or overlaps the first-load Preloader.
 * - Strictly non-blocking (`pointer-events-none`) so browser history, anchor
 *   links, and user navigation remain uninterrupted.
 * - Total duration stays within the 350ms–600ms guideline (~480ms).
 * - Refreshes ScrollTrigger positions cleanly once the destination route settles.
 */
export function PageTransition() {
  const { pathname } = useLocation();
  const { isIntroActive } = useExperience();
  const prefersReducedMotion = usePrefersReducedMotion();
  const prevPathRef = useRef<string>(pathname);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const curtainRef = useRef<HTMLDivElement | null>(null);
  const ridgeRef = useRef<SVGPolylineElement | null>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  const crest = useMemo(() => buildMountainCrestGeometry(1000, 220), []);

  useEffect(() => {
    ensureGsapRegistered();

    // Skip initial paint and avoid clashing with the initial preloader curtain.
    if (prevPathRef.current === pathname) {
      return;
    }
    prevPathRef.current = pathname;

    const refreshId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    if (
      isIntroActive ||
      prefersReducedMotion ||
      !overlayRef.current ||
      !curtainRef.current
    ) {
      return () => window.cancelAnimationFrame(refreshId);
    }

    // Kill any in-flight transition cleanly during rapid navigation
    timelineRef.current?.kill();

    const overlay = overlayRef.current;
    const curtain = curtainRef.current;
    const ridge = ridgeRef.current;

    const enterDuration = MOTION_DURATION.page * 0.44; // ~0.21s
    const exitDuration = MOTION_DURATION.page * 0.56; // ~0.27s (total ~0.48s)

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.set(overlay, { autoAlpha: 0 });
        ScrollTrigger.refresh();
      },
    });

    timelineRef.current = tl;

    tl.set(overlay, { autoAlpha: 1 })
      .fromTo(
        curtain,
        { yPercent: 100 },
        {
          yPercent: 0,
          duration: enterDuration,
          ease: MOTION_EASE.primary,
        },
        0,
      );

    if (ridge) {
      tl.fromTo(
        ridge,
        { strokeDasharray: 100, strokeDashoffset: 100, opacity: 0.9 },
        {
          strokeDashoffset: 0,
          opacity: 0.95,
          duration: enterDuration * 0.95,
          ease: MOTION_EASE.smooth,
        },
        0.03,
      );
    }

    tl.to(
      curtain,
      {
        yPercent: -120,
        duration: exitDuration,
        ease: MOTION_EASE.inOut,
      },
      enterDuration + 0.02,
    );

    return () => {
      window.cancelAnimationFrame(refreshId);
      tl.kill();
      if (overlayRef.current) {
        gsap.set(overlayRef.current, { autoAlpha: 0 });
      }
    };
  }, [pathname, prefersReducedMotion, isIntroActive]);

  if (prefersReducedMotion) {
    return null;
  }

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      data-testid="page-transition-overlay"
      className="fixed inset-0 z-50 pointer-events-none overflow-hidden invisible opacity-0"
    >
      <div
        ref={curtainRef}
        className="absolute inset-x-0 -top-[22vh] h-[122vh] flex flex-col will-change-transform"
      >
        {/* Twin-peak ErerTech geometric mountain crest leading edge */}
        <svg
          viewBox="0 0 1000 220"
          preserveAspectRatio="none"
          className="w-full h-[22vh] block shrink-0 -mb-px"
        >
          <polygon
            points={crest.silhouettePolygon}
            fill="var(--accent)"
          />
          <polyline
            ref={ridgeRef}
            points={crest.ridgePolyline}
            fill="none"
            stroke="#101010"
            strokeOpacity="0.28"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
            pathLength={100}
          />
        </svg>

        {/* Solid restrained orange architectural plane */}
        <div className="flex-1 bg-[var(--accent)]" />
      </div>
    </div>
  );
}
