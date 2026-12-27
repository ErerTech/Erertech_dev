import { useEffect, useRef } from 'react';
import { COMPANY_CONFIG } from '../../config/company';
import { usePrefersReducedMotion } from '../../hooks/useUtilities';
import { ensureGsapRegistered, gsap } from '../../lib/gsap';
import { MOTION_EASE, MOTION_STAGGER } from '../../lib/motion';
import { SectionLabel } from '../ui/EditorialPrimitives';
import { EditorialImage } from '../ui/EditorialImage';
import { InteractiveLink, SplitTextReveal } from '../ui/MotionPrimitives';

const STUDIO_STATEMENT =
  'An independent software engineering studio building digital products, enterprise systems and secure technology solutions.';

/**
 * Act 02 — Who we are (Editorial Studio Introduction).
 *
 * Full-width expressive manifesto with scroll-scrubbed typographic reveal,
 * subtle studio photography in the background, and zero boxes.
 */
export function StudioIntroSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const contourRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion || !sectionRef.current) return;
    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      const words = gsap.utils.toArray<HTMLElement>('[data-split-word]');
      if (words.length > 0) {
        gsap.fromTo(
          words,
          { opacity: 0.22 },
          {
            opacity: 1,
            stagger: MOTION_STAGGER.words,
            ease: MOTION_EASE.linear,
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 76%',
              end: 'center 46%',
              scrub: 0.4,
            },
          },
        );
      }

      if (contourRef.current) {
        gsap.fromTo(
          contourRef.current,
          { yPercent: -6 },
          {
            yPercent: 6,
            ease: MOTION_EASE.linear,
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          },
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <section
      id="studio-intro"
      ref={sectionRef}
      aria-labelledby="studio-intro-heading"
      className="relative overflow-hidden border-b border-[var(--border)] py-24 sm:py-36 lg:py-48"
    >
      {/* Studio photography drifts gently with scroll behind the manifesto. */}
      <div
        ref={contourRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
      >
        <EditorialImage
          src="/images/hero-studio.jpg"
          alt=""
          className="h-full w-full"
          imageClassName="opacity-25"
          objectPosition="center 45%"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, var(--background) 0%, color-mix(in srgb, var(--background) 88%, transparent) 42%, color-mix(in srgb, var(--background) 32%, transparent) 100%)',
          }}
        />
      </div>

      <div className="erer-container relative z-10">
        {/* Top chapter marker */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[var(--border)]">
          <SectionLabel index="02" text="WHO WE ARE" showIndicator />
          <span className="type-tech text-[var(--muted)]">
            {COMPANY_CONFIG.city.toUpperCase()} · {COMPANY_CONFIG.country.toUpperCase()}
          </span>
        </div>

        {/* Expressive viewport-wide manifesto */}
        <div className="mt-12 sm:mt-16 lg:mt-24 max-w-[82rem]">
          <h2
            id="studio-intro-heading"
            className="font-display font-medium tracking-[-0.04em] leading-[1.02] text-[var(--foreground)]"
            style={{ fontSize: 'clamp(2.25rem, 5.6vw, 5.5rem)' }}
          >
            We are ErerTech<span className="text-[var(--accent)]">.</span>
          </h2>

          <SplitTextReveal
            as="p"
            text={STUDIO_STATEMENT}
            highlightWords={['digital', 'enterprise', 'secure']}
            highlightClassName="text-[var(--accent)]"
            className="font-display font-medium tracking-[-0.034em] leading-[1.14] text-[var(--foreground)] mt-6 sm:mt-10"
            wordClassName="text-[clamp(1.65rem,4vw,3.95rem)]"
          />

          <p
            className="font-display font-medium tracking-[-0.03em] leading-[1.18] text-[var(--muted)] mt-8 sm:mt-12"
            style={{ fontSize: 'clamp(1.25rem, 2.4vw, 2.35rem)' }}
          >
            Based in {COMPANY_CONFIG.city}. Working beyond boundaries
            <span className="text-[var(--accent)]">.</span>
          </p>
        </div>

        {/* Lower editorial bar + direct studio link */}
        <div className="mt-14 sm:mt-20 pt-8 border-t border-[var(--border)] grid grid-cols-1 md:grid-cols-12 gap-6 items-end">
          <p className="md:col-span-7 type-body-lg text-[var(--text)] max-w-2xl">
            From architecture and interface craft to long-term operational security, we partner
            with ambitious teams to turn complex business challenges into dependable software.
          </p>
          <div className="md:col-span-5 flex flex-col md:items-end gap-3">
            <InteractiveLink to="/studio" icon="up-right" cursor="link">
              Inside the studio
            </InteractiveLink>
            <span className="type-tech text-[var(--muted)] md:text-right">
              STRATEGY · DESIGN · ENGINEERING · CYBERSECURITY
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
