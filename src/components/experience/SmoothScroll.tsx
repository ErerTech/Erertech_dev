import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { ensureGsapRegistered, ScrollTrigger } from '../../lib/gsap';
import { useExperience } from './ExperienceProvider';
import { usePrefersReducedMotion } from '../../hooks/useUtilities';

/**
 * Unified scroll orchestration without duplicate RAF loops or scroll hijacking.
 *
 * - Resets scroll position cleanly on route changes (respecting hash anchors).
 * - Refreshes GSAP ScrollTrigger positions when the first-load preloader settles
 *   and after viewport resize/orientation changes.
 * - Preserves native wheel/trackpad physics, accessibility, and mobile touch scrolling.
 */
export function SmoothScroll() {
  const { pathname, hash } = useLocation();
  const { introPhase } = useExperience();
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    ensureGsapRegistered();

    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'start',
        });
        return;
      }
    }

    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });

    const rafId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => window.cancelAnimationFrame(rafId);
  }, [pathname, hash, prefersReducedMotion]);

  // Refresh ScrollTrigger measurements once the first-load preloader hands control to the page
  useEffect(() => {
    if (introPhase !== 'complete') return;
    ensureGsapRegistered();

    const rafId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => window.cancelAnimationFrame(rafId);
  }, [introPhase]);

  // Debounced ScrollTrigger refresh on resize & font finish
  useEffect(() => {
    ensureGsapRegistered();
    let timeoutId: number | undefined;

    const onResize = () => {
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
      timeoutId = window.setTimeout(() => {
        ScrollTrigger.refresh();
      }, 180);
    };

    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      window.removeEventListener('resize', onResize);
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
    };
  }, []);

  return null;
}
