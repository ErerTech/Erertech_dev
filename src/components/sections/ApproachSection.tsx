import { useEffect, useRef, useState } from 'react';
import { APPROACH_STEPS } from '../../data/approach';
import { usePrefersReducedMotion } from '../../hooks/useUtilities';
import { ensureGsapRegistered, gsap, ScrollTrigger } from '../../lib/gsap';
import { MOTION_DURATION, MOTION_EASE } from '../../lib/motion';
import { ApproachDiagram } from '../graphics/TechnicalIllustrations';
import { SectionLabel } from '../ui/EditorialPrimitives';

export function ApproachSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const prefersReducedMotion = usePrefersReducedMotion();
  const desktopContainerRef = useRef<HTMLDivElement | null>(null);
  const stepsColRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const numberRef = useRef<HTMLDivElement | null>(null);
  const diagramRef = useRef<HTMLDivElement | null>(null);
  const stepRefs = useRef<(HTMLDivElement | null)[]>([]);
  const hasMountedRef = useRef(false);

  // GSAP ScrollTrigger-driven sticky storytelling + continuous scrubbed progress bar
  useEffect(() => {
    if (!desktopContainerRef.current || !stepsColRef.current) return;
    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      stepRefs.current.forEach((stepEl, idx) => {
        if (!stepEl) return;
        ScrollTrigger.create({
          trigger: stepEl,
          start: 'top 52%',
          end: 'bottom 52%',
          onEnter: () => setActiveIndex(idx),
          onEnterBack: () => setActiveIndex(idx),
        });
      });

      if (!prefersReducedMotion && progressBarRef.current) {
        gsap.fromTo(
          progressBarRef.current,
          { scaleX: 1 / APPROACH_STEPS.length, transformOrigin: 'left center' },
          {
            scaleX: 1,
            ease: MOTION_EASE.linear,
            scrollTrigger: {
              trigger: stepsColRef.current,
              start: 'top 52%',
              end: 'bottom 62%',
              scrub: true,
            },
          },
        );
      }
    }, desktopContainerRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  // Subtle architectural cross-transition when active phase changes
  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }

    if (prefersReducedMotion) return;

    const targets = [numberRef.current, diagramRef.current].filter(
      (el): el is HTMLDivElement => Boolean(el),
    );
    if (targets.length === 0) return;

    gsap.killTweensOf(targets);
    const tween = gsap.fromTo(
      targets,
      { opacity: 0.45, y: 10 },
      {
        opacity: 1,
        y: 0,
        duration: MOTION_DURATION.micro + 0.05,
        stagger: 0.03,
        ease: MOTION_EASE.primary,
        clearProps: 'transform,opacity',
      },
    );

    return () => {
      tween.kill();
    };
  }, [activeIndex, prefersReducedMotion]);

  const activeStep = APPROACH_STEPS[activeIndex] ?? APPROACH_STEPS[0];
  const progressPercent = ((activeIndex + 1) / APPROACH_STEPS.length) * 100;

  return (
    <section
      aria-labelledby="approach-heading"
      className="erer-section border-b border-[var(--border)]"
    >
      <div className="erer-container">
        <div className="mb-16 sm:mb-24 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8">
            <SectionLabel index="06" text="OUR APPROACH" showIndicator />
            <h2 id="approach-heading" className="type-section mt-5">
              From idea to impact<span className="text-[var(--accent)]">.</span>
            </h2>
          </div>
          <div className="lg:col-span-4 lg:text-right type-tech text-[var(--muted)]">
            SIX STRUCTURED PHASES · END-TO-END DELIVERY
          </div>
        </div>

        {/* Desktop: Sticky Left Number + Center Unboxed Architectural Diagram + Scrollable Right Steps */}
        <div
          ref={desktopContainerRef}
          className="hidden lg:grid grid-cols-12 gap-12 items-start"
        >
          {/* Left Sticky Step Number & Progress */}
          <div className="col-span-3 sticky top-28">
            <div className="overflow-hidden">
              <div
                ref={numberRef}
                data-testid="approach-active-number"
                className="font-display font-medium leading-[0.86] tracking-[-0.06em] text-[var(--foreground)] tabular-nums"
                style={{ fontSize: 'clamp(5.5rem, 8.5vw, 9.25rem)' }}
                aria-live="polite"
              >
                {activeStep.number}
              </div>
            </div>
            <div className="mt-7">
              <div className="flex items-center justify-between type-tech text-[var(--muted)] mb-2.5">
                <span className="text-[var(--foreground)]">{activeStep.title}</span>
                <span>
                  {activeStep.number} / 0{APPROACH_STEPS.length}
                </span>
              </div>
              <div className="w-full h-px bg-[var(--border)] overflow-hidden">
                <div
                  ref={progressBarRef}
                  className="h-full w-full bg-[var(--accent)] origin-left will-change-transform"
                  style={
                    prefersReducedMotion
                      ? { width: `${progressPercent}%` }
                      : undefined
                  }
                />
              </div>
            </div>
            <nav aria-label="Jump to approach phase" className="mt-9 space-y-2">
              {APPROACH_STEPS.map((step, idx) => (
                <button
                  key={step.number}
                  type="button"
                  onClick={() => {
                    setActiveIndex(idx);
                    stepRefs.current[idx]?.scrollIntoView({
                      behavior: prefersReducedMotion ? 'auto' : 'smooth',
                      block: 'center',
                    });
                  }}
                  className={`w-full text-left flex items-center gap-3.5 py-1.5 text-xs font-mono-tech tracking-[0.12em] transition-colors duration-200 ${
                    idx === activeIndex
                      ? 'text-[var(--accent-text)] font-medium'
                      : 'text-[var(--muted)] hover:text-[var(--foreground)]'
                  }`}
                >
                  <span>{step.number}</span>
                  <span>{step.title.toUpperCase()}</span>
                </button>
              ))}
            </nav>
          </div>

          {/* Center Sticky Architectural Plate */}
          <div className="col-span-4 sticky top-28">
            <div ref={diagramRef}>
              <ApproachDiagram
                visualKey={activeStep.visualKey}
                stepNumber={activeStep.number}
              />
            </div>
          </div>

          {/* Right Detailed Steps */}
          <div
            ref={stepsColRef}
            className="col-span-5 divide-y divide-[var(--border)] border-t border-[var(--border)]"
          >
            {APPROACH_STEPS.map((step, idx) => {
              const isCurrent = idx === activeIndex;
              return (
                <div
                  key={step.number}
                  ref={(el) => {
                    stepRefs.current[idx] = el;
                  }}
                  data-step-index={idx}
                  onMouseEnter={() => setActiveIndex(idx)}
                  className={`py-16 transition-opacity duration-300 ${
                    isCurrent ? 'opacity-100' : 'opacity-55 hover:opacity-100'
                  }`}
                >
                  <div className="type-tech text-[var(--accent-text)]">
                    PHASE {step.number}
                  </div>
                  <h3 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.03em] mt-3">
                    {step.title}
                  </h3>
                  <p className="type-body-lg text-[var(--text)] mt-4">
                    {step.summary}
                  </p>
                  <ul className="mt-7 space-y-2.5">
                    {step.deliverables.map((item) => (
                      <li
                        key={item}
                        className="text-sm text-[var(--muted)] flex items-baseline gap-3"
                      >
                        <span className="text-[var(--accent-text)] font-mono-tech text-xs">
                          —
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>

        {/* Mobile / Tablet readable timeline (2-column architectural grid on tablet) */}
        <div className="lg:hidden border-t border-[var(--border)] grid grid-cols-1 sm:grid-cols-2 sm:gap-x-10">
          {APPROACH_STEPS.map((step) => (
            <div key={step.number} className="py-7 sm:py-8 border-b border-[var(--border)]">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-display text-xl sm:text-2xl font-medium tracking-[-0.02em]">
                  <span className="font-mono-tech text-xs text-[var(--accent-text)] mr-3">
                    {step.number}
                  </span>
                  {step.title}
                </h3>
              </div>
              <p className="text-sm sm:text-base text-[var(--text)] mt-3 leading-relaxed">
                {step.summary}
              </p>
              <ul className="mt-4 space-y-1.5">
                {step.deliverables.map((item) => (
                  <li key={item} className="text-sm text-[var(--muted)]">
                    — {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
