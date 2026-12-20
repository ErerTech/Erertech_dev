import { useEffect, useRef } from 'react';
import { gsap } from '../lib/gsap';
import { computeMagneticOffset, MOTION_DURATION, MOTION_EASE } from '../lib/motion';
import { usePrefersReducedMotion } from './useUtilities';

interface UseMagneticOptions {
  enabled?: boolean;
  maxPull?: number;
  strength?: number;
}

/**
 * Restrained desktop-only magnetic interaction for primary CTA buttons.
 *
 * Automatically disables on touch / coarse-pointer devices and whenever
 * prefers-reduced-motion is active. Cleans up listeners and tweens on unmount.
 */
export function useMagnetic<T extends HTMLElement>({
  enabled = true,
  maxPull = 7,
  strength = 0.22,
}: UseMagneticOptions = {}) {
  const ref = useRef<T | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!enabled || prefersReducedMotion || !el || typeof window === 'undefined') {
      return;
    }

    const supportsFineHover =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    if (!supportsFineHover) {
      return;
    }

    const moveX = gsap.quickTo(el, 'x', {
      duration: MOTION_DURATION.micro,
      ease: MOTION_EASE.primary,
    });
    const moveY = gsap.quickTo(el, 'y', {
      duration: MOTION_DURATION.micro,
      ease: MOTION_EASE.primary,
    });

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType && event.pointerType !== 'mouse') return;
      const rect = el.getBoundingClientRect();
      const offset = computeMagneticOffset(
        event.clientX,
        event.clientY,
        rect,
        maxPull,
        strength,
      );
      moveX(offset.x);
      moveY(offset.y);
    };

    const handleReset = () => {
      moveX(0);
      moveY(0);
    };

    el.addEventListener('pointermove', handlePointerMove);
    el.addEventListener('pointerleave', handleReset);
    el.addEventListener('blur', handleReset);

    return () => {
      el.removeEventListener('pointermove', handlePointerMove);
      el.removeEventListener('pointerleave', handleReset);
      el.removeEventListener('blur', handleReset);
      gsap.killTweensOf(el);
      gsap.set(el, { clearProps: 'x,y' });
    };
  }, [enabled, maxPull, strength, prefersReducedMotion]);

  return ref;
}
