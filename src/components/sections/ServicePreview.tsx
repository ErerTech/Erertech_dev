import { useEffect, useRef } from 'react';
import type { ServiceItem } from '../../types';
import { ensureGsapRegistered, gsap } from '../../lib/gsap';
import { MOTION_EASE } from '../../lib/motion';
import { ServiceIllustration } from '../graphics/TechnicalIllustrations';

interface ServicePreviewProps {
  services: readonly ServiceItem[];
  activeIndex: number;
  visible: boolean;
  pointerY: number;
}

/**
 * ServicePreview — Desktop floating architectural preview plate for ServicesSection.
 *
 * Pre-mounts all 6 original SVG ServiceIllustration studies so hovering between
 * rows crossfades cleanly at 60fps with zero network requests or layout shifts.
 * Positioned in the right visual corridor so it never obstructs row titles.
 */
export function ServicePreview({
  services,
  activeIndex,
  visible,
  pointerY,
}: ServicePreviewProps) {
  const plateRef = useRef<HTMLDivElement | null>(null);
  const yToRef = useRef<gsap.QuickToFunc | null>(null);

  useEffect(() => {
    const el = plateRef.current;
    if (!el) return;
    ensureGsapRegistered();
    yToRef.current = gsap.quickTo(el, 'y', {
      duration: 0.42,
      ease: MOTION_EASE.primary,
    });
  }, []);

  useEffect(() => {
    yToRef.current?.(pointerY);
  }, [pointerY]);

  const activeService = services[activeIndex] ?? services[0];

  return (
    <div
      ref={plateRef}
      aria-hidden="true"
      data-testid="service-floating-preview"
      className={`pointer-events-none hidden lg:block absolute right-20 xl:right-28 top-0 z-20 w-[300px] xl:w-[340px] transition-opacity duration-300 will-change-transform ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div className="bg-[var(--background)] border border-[var(--border)] p-6 shadow-[0_24px_64px_-24px_rgba(0,0,0,0.28)]">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
          <span className="font-mono-tech text-xs text-[var(--accent-text)] font-medium">
            {activeService.number} / DISCIPLINE
          </span>
          <span className="w-2 h-2 bg-[var(--accent)]" />
        </div>

        {/* Stacked pre-mounted SVG plates for instantaneous smooth crossfade */}
        <div className="relative aspect-[320/210] my-5 text-[var(--foreground)]">
          {services.map((service, idx) => {
            const isActive = idx === activeIndex;
            return (
              <div
                key={service.slug}
                className={`absolute inset-0 flex items-center justify-center transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  isActive ? 'opacity-100 scale-100' : 'opacity-0 scale-[0.96]'
                }`}
              >
                <ServiceIllustration
                  variant={service.illustrationKey}
                  className="w-full h-auto max-h-full"
                />
              </div>
            );
          })}
        </div>

        <div className="pt-4 border-t border-[var(--border)]">
          <div className="font-display text-lg font-medium tracking-[-0.02em] text-[var(--foreground)]">
            {activeService.name}
          </div>
          <p className="text-xs text-[var(--muted)] mt-1.5 leading-relaxed">
            {activeService.tagline}
          </p>
        </div>
      </div>
    </div>
  );
}
