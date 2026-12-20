import { useEffect, useRef } from 'react';
import { ensureGsapRegistered, gsap } from '../../lib/gsap';
import {
  type CursorVariant,
  getCursorLabel,
  normalizeCursorVariant,
} from '../../lib/experience';
import { MOTION_DURATION, MOTION_EASE } from '../../lib/motion';
import { usePrefersReducedMotion } from '../../hooks/useUtilities';

const NATIVE_INPUT_SELECTOR =
  'input, textarea, select, [contenteditable="true"], [data-cursor="native"]';

/**
 * Refined desktop-only custom cursor.
 *
 * - Strictly disabled on touch/coarse pointers and `prefers-reduced-motion`.
 * - Zero React re-renders during pointer movement (driven exclusively via GSAP quickTo).
 * - Context-aware states via `data-cursor="link|project|service|drag|contact|media"`.
 * - Preserves native cursor over text inputs, selects, and textareas.
 */
export function CustomCursor() {
  const prefersReducedMotion = usePrefersReducedMotion();
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    if (prefersReducedMotion || typeof window === 'undefined') return;
    const finePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!finePointerQuery.matches) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    const labelEl = labelRef.current;
    if (!dot || !ring || !labelEl) return;

    ensureGsapRegistered();

    let visible = false;
    let activeVariant: CursorVariant = 'default';
    let suppressedOverInput = false;
    let lastClientX = -1;
    let lastClientY = -1;

    const dotX = gsap.quickTo(dot, 'x', { duration: 0.08, ease: 'power2.out' });
    const dotY = gsap.quickTo(dot, 'y', { duration: 0.08, ease: 'power2.out' });
    const ringX = gsap.quickTo(ring, 'x', {
      duration: MOTION_DURATION.cursor,
      ease: MOTION_EASE.primary,
    });
    const ringY = gsap.quickTo(ring, 'y', {
      duration: MOTION_DURATION.cursor,
      ease: MOTION_EASE.primary,
    });

    const applyVariant = (next: CursorVariant) => {
      if (next === activeVariant) return;
      activeVariant = next;
      const label = getCursorLabel(next);
      labelEl.textContent = label;
      ring.dataset.variant = next;
      dot.dataset.variant = next;

      if (next === 'project' || next === 'service' || next === 'drag' || next === 'contact') {
        const size = next === 'contact' ? 92 : 76;
        gsap.to(ring, {
          width: size,
          height: size,
          borderColor: 'var(--accent)',
          backgroundColor: 'var(--accent)',
          color: '#101010',
          duration: 0.24,
          ease: MOTION_EASE.primary,
          overwrite: 'auto',
        });
        gsap.to(dot, { scale: 0, opacity: 0, duration: 0.16, overwrite: 'auto' });
        gsap.to(labelEl, { opacity: 1, scale: 1, duration: 0.2, overwrite: 'auto' });
      } else if (next === 'media') {
        gsap.to(ring, {
          width: 54,
          height: 54,
          borderColor: 'var(--accent)',
          backgroundColor: 'rgba(255, 87, 0, 0.14)',
          color: 'var(--accent)',
          duration: 0.22,
          ease: MOTION_EASE.primary,
          overwrite: 'auto',
        });
        gsap.to(dot, { scale: 0.5, opacity: 0.9, duration: 0.16, overwrite: 'auto' });
        gsap.to(labelEl, { opacity: 1, scale: 1, duration: 0.18, overwrite: 'auto' });
      } else if (next === 'link') {
        gsap.to(ring, {
          width: 44,
          height: 44,
          borderColor: 'var(--accent)',
          backgroundColor: 'rgba(255, 87, 0, 0.08)',
          color: 'var(--foreground)',
          duration: 0.22,
          ease: MOTION_EASE.primary,
          overwrite: 'auto',
        });
        gsap.to(dot, { scale: 0.65, opacity: 1, duration: 0.16, overwrite: 'auto' });
        gsap.to(labelEl, { opacity: 0, scale: 0.85, duration: 0.14, overwrite: 'auto' });
      } else {
        gsap.to(ring, {
          width: 32,
          height: 32,
          borderColor: 'color-mix(in srgb, var(--foreground) 34%, transparent)',
          backgroundColor: 'transparent',
          color: 'var(--foreground)',
          duration: 0.22,
          ease: MOTION_EASE.primary,
          overwrite: 'auto',
        });
        gsap.to(dot, { scale: 1, opacity: 1, duration: 0.16, overwrite: 'auto' });
        gsap.to(labelEl, { opacity: 0, scale: 0.85, duration: 0.14, overwrite: 'auto' });
      }
    };

    const setCursorVisibility = (show: boolean) => {
      if (show === visible) return;
      visible = show;
      gsap.to([dot, ring], {
        autoAlpha: show ? 1 : 0,
        duration: 0.18,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    };

    const resolveTargetVariant = (target: EventTarget | null): CursorVariant => {
      if (!(target instanceof Element)) return 'default';

      if (target.closest(NATIVE_INPUT_SELECTOR)) {
        suppressedOverInput = true;
        return 'default';
      }
      suppressedOverInput = false;

      const explicit = target.closest('[data-cursor]');
      if (explicit) {
        return normalizeCursorVariant(explicit.getAttribute('data-cursor'));
      }

      if (target.closest('a, button, [role="button"], summary')) {
        return 'link';
      }

      return 'default';
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      lastClientX = e.clientX;
      lastClientY = e.clientY;

      const nextVariant = resolveTargetVariant(e.target);

      if (suppressedOverInput) {
        setCursorVisibility(false);
        return;
      }

      if (!visible) {
        gsap.set([dot, ring], { x: e.clientX, y: e.clientY });
        setCursorVisibility(true);
      } else {
        dotX(e.clientX);
        dotY(e.clientY);
        ringX(e.clientX);
        ringY(e.clientY);
      }

      applyVariant(nextVariant);
    };

    const onScroll = () => {
      if (!visible || lastClientX < 0 || lastClientY < 0) return;
      const elUnderPointer = document.elementFromPoint(lastClientX, lastClientY);
      const nextVariant = resolveTargetVariant(elUnderPointer);
      if (suppressedOverInput) {
        setCursorVisibility(false);
      } else {
        applyVariant(nextVariant);
      }
    };

    const onPointerDown = () => {
      if (!visible) return;
      gsap.to(ring, { scale: 0.88, duration: 0.14, ease: 'power2.out' });
    };

    const onPointerUp = () => {
      if (!visible) return;
      gsap.to(ring, { scale: 1, duration: 0.2, ease: 'power3.out' });
    };

    const onMouseLeave = () => {
      setCursorVisibility(false);
      applyVariant('default');
    };

    const onWindowBlur = () => {
      setCursorVisibility(false);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    document.documentElement.addEventListener('mouseleave', onMouseLeave);
    window.addEventListener('blur', onWindowBlur);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.documentElement.removeEventListener('mouseleave', onMouseLeave);
      window.removeEventListener('blur', onWindowBlur);
      gsap.killTweensOf([dot, ring, labelEl]);
    };
  }, [prefersReducedMotion]);

  if (prefersReducedMotion) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      data-testid="custom-cursor"
      className="pointer-events-none fixed inset-0 z-[95] hidden [@media(hover:hover)_and_(pointer:fine)]:block"
    >
      {/* Outer architectural ring + contextual action label */}
      <div
        ref={ringRef}
        data-variant="default"
        className="fixed left-0 top-0 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full border border-[var(--foreground)]/35 flex items-center justify-center invisible opacity-0 will-change-transform"
      >
        <span
          ref={labelRef}
          className="font-mono-tech text-[10px] font-semibold tracking-[0.14em] uppercase leading-none opacity-0 select-none whitespace-nowrap"
        />
      </div>

      {/* Crisp orange center reticle dot */}
      <div
        ref={dotRef}
        data-variant="default"
        className="fixed left-0 top-0 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-[var(--accent)] invisible opacity-0 will-change-transform"
      />
    </div>
  );
}
