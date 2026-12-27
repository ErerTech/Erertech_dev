import { useEffect, useRef } from 'react';
import { COMPANY_CONFIG } from '../../config/company';
import { useAddisAbabaTime, usePrefersReducedMotion } from '../../hooks/useUtilities';
import { ensureGsapRegistered, gsap } from '../../lib/gsap';
import { MOTION_DURATION, MOTION_EASE, MOTION_STAGGER } from '../../lib/motion';
import { useExperience } from '../experience/ExperienceProvider';
import { DirectionalArrow } from '../ui/EditorialPrimitives';
import { EditorialImage } from '../ui/EditorialImage';
import { InteractiveLink, MagneticButton } from '../ui/MotionPrimitives';

/**
 * Full-bleed photographic hero. The photograph supplies the atmosphere while
 * the editorial type and restrained brand accents keep the message legible.
 */
export function HeroSection() {
  const containerRef = useRef<HTMLElement | null>(null);
  const hasAnimatedRef = useRef(false);
  const addisTime = useAddisAbabaTime();
  const prefersReducedMotion = usePrefersReducedMotion();
  const { isHeroReady, isIntroActive } = useExperience();
  const hideUntilReveal = !isHeroReady && !prefersReducedMotion;

  useEffect(() => {
    if (!isHeroReady || hasAnimatedRef.current || !containerRef.current) return;
    hasAnimatedRef.current = true;
    if (prefersReducedMotion) return;

    ensureGsapRegistered();
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: MOTION_EASE.expo } });
      tl.fromTo(
        '[data-hero-media]',
        { opacity: 0, scale: 1.055 },
        {
          opacity: 1,
          scale: 1,
          duration: 1.35,
          ease: MOTION_EASE.smooth,
          clearProps: 'transform,opacity',
        },
        0,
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
          0.12,
        )
        .fromTo(
          '[data-hero-reveal]',
          { y: 18, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.68,
            stagger: 0.075,
            ease: MOTION_EASE.primary,
            clearProps: 'transform,opacity',
          },
          0.28,
        )
        .fromTo(
          '[data-hero-rule]',
          { scaleX: 0, transformOrigin: 'left center' },
          {
            scaleX: 1,
            duration: 0.8,
            ease: MOTION_EASE.smooth,
            clearProps: 'transform',
          },
          0.3,
        )
        .fromTo(
          '[data-hero-scroll]',
          { y: 14, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.62,
            ease: MOTION_EASE.primary,
            clearProps: 'transform,opacity',
          },
          0.42,
        );
    }, containerRef);

    return () => ctx.revert();
  }, [isHeroReady, prefersReducedMotion]);

  const scrollToStudio = () => {
    document.getElementById('studio-intro')?.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  return (
    <section
      ref={containerRef}
      aria-labelledby="hero-heading"
      data-hero-active={isHeroReady ? 'true' : 'false'}
      className="relative -mt-[calc(72px+env(safe-area-inset-top))] sm:-mt-[calc(80px+env(safe-area-inset-top))] min-h-[100svh] overflow-hidden bg-[#101010] text-white"
    >
      <div
        data-hero-media
        className={`absolute inset-0 ${hideUntilReveal ? 'opacity-0' : ''}`}
      >
        <EditorialImage
          src="/images/hero-studio.jpg"
          alt="A software engineering team collaborating in a modern studio"
          priority
          className="h-full w-full"
          objectPosition="center 45%"
        />
        <div
          className="absolute inset-0 bg-[#080808]/45"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0"
          aria-hidden="true"
          style={{
            background:
              'linear-gradient(180deg, rgba(5,5,5,0.62) 0%, rgba(5,5,5,0.08) 34%, rgba(5,5,5,0.18) 58%, rgba(5,5,5,0.82) 100%)',
          }}
        />
        <div
          className="absolute inset-0"
          aria-hidden="true"
          style={{
            background:
              'radial-gradient(circle at 78% 32%, transparent 0%, rgba(5,5,5,0.28) 78%)',
          }}
        />
      </div>

      <div
        className={`relative z-10 erer-container flex min-h-[100svh] flex-col justify-between pt-[104px] sm:pt-[128px] pb-6 sm:pb-9 ${
          isIntroActive && !isHeroReady ? 'pointer-events-none' : ''
        }`}
      >
        <div
          data-hero-reveal
          className={`flex flex-wrap items-center justify-between gap-4 border-b border-white/25 pb-3.5 sm:pb-4 ${
            hideUntilReveal ? 'opacity-0' : ''
          }`}
        >
          <div className="inline-flex items-center gap-3">
            <span className="w-2 h-2 bg-[var(--accent)]" aria-hidden="true" />
            <span className="type-tech text-white/75">
              INDEPENDENT SOFTWARE ENGINEERING STUDIO
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-4 type-tech text-white/60">
            <span>01 / IMMERSIVE INTRODUCTION</span>
            <span className="text-[var(--accent)]" aria-hidden="true">·</span>
            <span>{COMPANY_CONFIG.coordinates}</span>
          </div>
        </div>

        <div className="my-auto py-10 sm:py-14 lg:py-16">
          <div className="relative">
            <div>
              <p
                data-hero-reveal
                className={`type-tech text-white/65 mb-5 sm:mb-7 ${
                  hideUntilReveal ? 'opacity-0' : ''
                }`}
              >
                SOFTWARE · SYSTEMS · SECURITY
              </p>
              <h1
                id="hero-heading"
                className="type-hero-cinema uppercase text-white select-none"
              >
                <span className="block overflow-hidden py-[0.04em] -my-[0.04em] text-left">
                  <span
                    data-hero-line
                    className={`block will-change-transform ${
                      hideUntilReveal ? 'opacity-0 translate-y-full' : ''
                    }`}
                  >
                    WE ENGINEER
                  </span>
                </span>
                <span className="block overflow-hidden py-[0.04em] -my-[0.04em] text-left sm:text-center lg:pl-[4vw]">
                  <span
                    data-hero-line
                    className={`block will-change-transform ${
                      hideUntilReveal ? 'opacity-0 translate-y-full' : ''
                    }`}
                  >
                    WHAT&apos;S
                  </span>
                </span>
                <span className="block overflow-hidden py-[0.04em] -my-[0.04em] text-left sm:text-right">
                  <span
                    data-hero-line
                    className={`block will-change-transform ${
                      hideUntilReveal ? 'opacity-0 translate-y-full' : ''
                    }`}
                  >
                    NEXT<span className="text-[var(--accent)]">.</span>
                  </span>
                </span>
              </h1>
            </div>

          </div>
        </div>

        <div className="space-y-6">
          <div
            data-hero-rule
            aria-hidden="true"
            className={`h-px w-full bg-white/25 ${
              hideUntilReveal ? 'scale-x-0 origin-left' : ''
            }`}
          />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-end">
            <div
              data-hero-reveal
              className={`lg:col-span-6 space-y-5 ${hideUntilReveal ? 'opacity-0' : ''}`}
            >
              <p className="type-body-lg text-white/80 max-w-[34rem]">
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
                <InteractiveLink
                  to="/work"
                  icon="up-right"
                  cursor="link"
                  className="!text-white hover:!text-white/70"
                >
                  Explore our work
                </InteractiveLink>
              </div>
            </div>

            <div className="lg:col-span-6 flex flex-wrap sm:flex-nowrap items-center justify-between lg:justify-end gap-x-10 gap-y-4 pt-2 lg:pt-0">
              <div
                data-hero-reveal
                className={`flex flex-wrap items-center gap-x-6 gap-y-1.5 type-tech text-white/60 ${
                  hideUntilReveal ? 'opacity-0' : ''
                }`}
              >
                <span>
                  {COMPANY_CONFIG.city.toUpperCase()}, {COMPANY_CONFIG.country.toUpperCase()}
                </span>
                <span className="text-white/90">{addisTime}</span>
              </div>
              <div data-hero-scroll className={hideUntilReveal ? 'opacity-0' : ''}>
                <button
                  type="button"
                  onClick={scrollToStudio}
                  aria-label="Scroll to explore the studio"
                  className="group inline-flex items-center gap-3.5 min-h-[44px] text-left"
                >
                  <span className="relative flex h-11 w-11 items-center justify-center rounded-full border border-white/35 group-hover:border-[var(--accent)] transition-colors duration-300">
                    <DirectionalArrow
                      direction="down"
                      className="w-4 h-4 text-white group-hover:text-[var(--accent)] transition-colors duration-200"
                    />
                  </span>
                  <span className="type-tech text-white/65 group-hover:text-white transition-colors duration-200">
                    Scroll to explore
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
