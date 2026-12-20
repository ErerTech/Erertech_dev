import { useEffect, useRef } from 'react';
import { COMPANY_CONFIG } from '../../config/company';
import { usePrefersReducedMotion } from '../../hooks/useUtilities';
import { buildMountainExpansionClipPath } from '../../lib/experience';
import { ensureGsapRegistered, gsap } from '../../lib/gsap';
import { MOTION_EASE } from '../../lib/motion';
import { BrandMountainContours } from '../graphics/TechnicalIllustrations';
import { MagneticButton } from '../ui/MotionPrimitives';

/**
 * Act 05 — Built in Addis Ababa (Signature Full-Screen Orange Manifesto).
 *
 * - Scroll-driven clip-path expansion rises from the official ErerTech twin-peak
 *   mountain silhouette into a full-bleed #FF5700 orange plane.
 * - Oversized black uppercase typography with crisp WCAG AAA contrast on orange.
 * - Animated architectural mountain contours & understated geographic metadata.
 */
export function OrangeBrandSection() {
  const outerRef = useRef<HTMLElement | null>(null);
  const orangePlaneRef = useRef<HTMLDivElement | null>(null);
  const contoursRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion || !outerRef.current || !orangePlaneRef.current) return;
    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      const plane = orangePlaneRef.current!;
      const morphProxy = { progress: 0 };

      // Morph clip-path from twin-peak silhouette (0) to full rectangle (1) as section enters
      gsap.set(plane, { clipPath: buildMountainExpansionClipPath(0) });
      gsap.to(morphProxy, {
        progress: 1,
        ease: MOTION_EASE.linear,
        onUpdate: () => {
          plane.style.clipPath = buildMountainExpansionClipPath(morphProxy.progress);
        },
        scrollTrigger: {
          trigger: outerRef.current,
          start: 'top 92%',
          end: 'top 28%',
          scrub: 0.35,
        },
      });

      // Staggered masked headline lines inside the orange manifesto
      gsap.fromTo(
        '[data-orange-line]',
        { yPercent: 105, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.09,
          ease: MOTION_EASE.expo,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: outerRef.current,
            start: 'top 62%',
            once: true,
          },
        },
      );

      // Gentle vertical contour parallax
      if (contoursRef.current) {
        gsap.fromTo(
          contoursRef.current,
          { yPercent: -8 },
          {
            yPercent: 8,
            ease: MOTION_EASE.linear,
            scrollTrigger: {
              trigger: outerRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          },
        );
      }
    }, outerRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <section
      ref={outerRef}
      aria-labelledby="orange-brand-heading"
      className="relative w-full bg-[var(--background)] overflow-hidden"
    >
      <div
        ref={orangePlaneRef}
        className="relative w-full min-h-[86svh] sm:min-h-[92svh] flex flex-col justify-between bg-[#FF5700] text-[#101010] overflow-hidden"
      >
        {/* Oversized architectural twin-peak mountain contour lines */}
        <div
          ref={contoursRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
        >
          <BrandMountainContours
            strokeColor="#101010"
            opacity={0.18}
            className="w-full h-full"
          />
        </div>

        <div className="erer-container relative z-10 flex-1 flex flex-col justify-between py-16 sm:py-24 lg:py-32">
          {/* Top understated geographic metadata strip */}
          <div className="pb-5 border-b border-[#101010]/20 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 type-tech text-[#101010]/85">
            <span>05 / ORIGIN &amp; AMBITION</span>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
              <span>{COMPANY_CONFIG.country.toUpperCase()}</span>
              <span aria-hidden="true">·</span>
              <span>{COMPANY_CONFIG.region.toUpperCase()}</span>
              <span aria-hidden="true">·</span>
              <span>{COMPANY_CONFIG.utcOffsetLabel}</span>
            </div>
          </div>

          {/* Monumental viewport-filling black manifesto typography */}
          <div className="my-auto py-12 sm:py-16">
            <h2
              id="orange-brand-heading"
              className="font-display font-medium uppercase tracking-[-0.048em] leading-[0.88] text-[#101010]"
              style={{ fontSize: 'clamp(2.55rem, 9.6vw, 10.25rem)' }}
            >
              <span className="block overflow-hidden py-[0.04em] -my-[0.04em]">
                <span data-orange-line className="block will-change-transform">
                  BUILT IN
                </span>
              </span>
              <span className="block overflow-hidden py-[0.04em] -my-[0.04em]">
                <span data-orange-line className="block will-change-transform">
                  ADDIS ABABA.
                </span>
              </span>
              <span className="block overflow-hidden py-[0.04em] -my-[0.04em] mt-3 sm:mt-5 lg:text-right">
                <span data-orange-line className="block will-change-transform">
                  ENGINEERED
                </span>
              </span>
              <span className="block overflow-hidden py-[0.04em] -my-[0.04em] lg:text-right">
                <span data-orange-line className="block will-change-transform">
                  FOR THE WORLD.
                </span>
              </span>
            </h2>
          </div>

          {/* Lower editorial closing strip */}
          <div className="pt-8 border-t border-[#101010]/20 grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
            <div className="lg:col-span-6 space-y-2">
              <div className="type-tech text-[#101010]/75">
                {COMPANY_CONFIG.coordinates}
              </div>
              <p className="text-base sm:text-lg text-[#101010]/90 leading-relaxed max-w-xl">
                International software engineering craft anchored in Ethiopia&apos;s growing
                technology hub—built to global reliability and security standards.
              </p>
            </div>

            <div className="lg:col-span-6 flex lg:justify-end">
              <MagneticButton
                to="/studio"
                variant="dark"
                cursor="link"
                icon="up-right"
              >
                Discover our studio
              </MagneticButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
