import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import type { ProjectItem } from '../../types';
import { usePrefersReducedMotion } from '../../hooks/useUtilities';
import { ensureGsapRegistered, gsap } from '../../lib/gsap';
import { MOTION_EASE } from '../../lib/motion';
import { ProjectVisualStudy } from '../graphics/TechnicalIllustrations';
import { DirectionalArrow } from '../ui/EditorialPrimitives';

interface ProjectRevealProps {
  project: ProjectItem;
  index: number;
}

/**
 * ProjectReveal — Full-width cinematic project chapter.
 *
 * Replaces generic card grids with sequential editorial chapters featuring:
 * - Oversized index & title typography
 * - Scroll-triggered geometric clip-path reveal + scrubbed scale parallax
 * - Explicit "Concept project" transparency label
 * - Context-aware `data-cursor="project"` ("VIEW") hover interaction
 */
export function ProjectReveal({ project, index }: ProjectRevealProps) {
  const articleRef = useRef<HTMLElement | null>(null);
  const clipFrameRef = useRef<HTMLDivElement | null>(null);
  const mediaInnerRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const displayIndex = String(index + 1).padStart(2, '0');

  useEffect(() => {
    if (prefersReducedMotion || !articleRef.current) return;
    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      if (clipFrameRef.current) {
        gsap.fromTo(
          clipFrameRef.current,
          { clipPath: 'inset(12% 0% 0% 0%)', opacity: 0.72 },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            opacity: 1,
            duration: 0.9,
            ease: MOTION_EASE.expo,
            clearProps: 'clipPath,opacity',
            scrollTrigger: {
              trigger: clipFrameRef.current,
              start: 'top 84%',
              once: true,
            },
          },
        );
      }

      if (mediaInnerRef.current && window.innerWidth >= 768) {
        gsap.fromTo(
          mediaInnerRef.current,
          { scale: 1.09, yPercent: -3.5 },
          {
            scale: 1.01,
            yPercent: 3.5,
            ease: MOTION_EASE.linear,
            scrollTrigger: {
              trigger: articleRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          },
        );
      }
    }, articleRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <article
      ref={articleRef}
      className="border-t border-[var(--border)] py-12 sm:py-16 lg:py-24"
    >
      {/* Chapter header: oversized index + project title + category metadata */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-end mb-8 sm:mb-10">
        <div className="lg:col-span-9 min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 type-tech text-[var(--muted)]">
            <span className="text-[var(--accent-text)] font-medium">{displayIndex}</span>
            <span aria-hidden="true">/</span>
            <span className="text-[var(--foreground)]">
              {project.isConcept ? 'CONCEPT PROJECT' : project.year}
            </span>
            <span aria-hidden="true">·</span>
            <span>{project.category}</span>
          </div>

          <h3 className="font-display text-[clamp(1.85rem,4.8vw,4.75rem)] font-medium tracking-[-0.038em] leading-[0.98] mt-3 sm:mt-4">
            <Link
              to={`/work/${project.slug}`}
              data-cursor="project"
              className="hover:text-[var(--accent)] transition-colors duration-200"
            >
              {project.title}
            </Link>
          </h3>
        </div>

        <div className="lg:col-span-3 flex lg:justify-end">
          <Link
            to={`/work/${project.slug}`}
            data-cursor="project"
            className="group editorial-link min-h-[44px] sm:min-h-0 text-sm sm:text-[15px] font-medium text-[var(--foreground)] hover:text-[var(--accent-text)] transition-colors duration-200"
          >
            <span>Examine study</span>
            <DirectionalArrow direction="up-right" className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Monumental full-width interactive visual stage */}
      <Link
        to={`/work/${project.slug}`}
        data-cursor="project"
        className="group block overflow-hidden"
        aria-label={`Examine ${project.title} ${project.isConcept ? 'concept study' : 'case study'}`}
      >
        <div ref={clipFrameRef} className="overflow-hidden border border-[var(--border)]">
          <div ref={mediaInnerRef} className="will-change-transform">
            <div className="transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] md:group-hover:scale-[1.03]">
              <ProjectVisualStudy
                visualType={project.visualType}
                className="min-h-[240px] sm:min-h-[380px] lg:min-h-[500px] border-0"
              />
            </div>
          </div>
        </div>
      </Link>

      {/* Editorial caption & technical stack strip */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 mt-7 sm:mt-9 items-start">
        <p className="lg:col-span-7 type-body-lg text-[var(--text)] max-w-2xl">
          {project.description}
        </p>

        <div className="lg:col-span-5 flex flex-col lg:items-end gap-2.5 text-xs font-mono-tech text-[var(--muted)]">
          <span className="text-[var(--foreground)]/85 lg:text-right">
            {project.scopeSummary}
          </span>
          <span className="lg:text-right">
            {project.technologies.slice(0, 4).join(' · ')}
          </span>
        </div>
      </div>
    </article>
  );
}
