import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { COMPANY_CONFIG } from '../config/company';
import { PROJECTS } from '../data/projects';
import { usePrefersReducedMotion } from '../hooks/useUtilities';
import { filterProjectsByCategory, getProjectCategories } from '../lib/filters';
import { ensureGsapRegistered, gsap } from '../lib/gsap';
import { MOTION_EASE } from '../lib/motion';
import { ProjectVisualStudy } from '../components/graphics/TechnicalIllustrations';
import { ContactCtaSection } from '../components/sections/ContactCtaSection';
import { PageSEO } from '../components/seo/PageSEO';
import {
  DirectionalArrow,
  SectionLabel,
} from '../components/ui/EditorialPrimitives';

export function WorkPage() {
  const categories = getProjectCategories(PROJECTS);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const visibleProjects = filterProjectsByCategory(PROJECTS, selectedCategory);
  const prefersReducedMotion = usePrefersReducedMotion();
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (prefersReducedMotion || !listRef.current || window.innerWidth < 768) return;
    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      const frames = gsap.utils.toArray<HTMLElement>('[data-parallax-frame]');
      frames.forEach((frame) => {
        const media = frame.querySelector<HTMLElement>('[data-parallax-media]');
        if (!media) return;

        gsap.fromTo(
          media,
          { yPercent: -4 },
          {
            yPercent: 4,
            ease: MOTION_EASE.linear,
            scrollTrigger: {
              trigger: frame,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          },
        );
      });
    }, listRef);

    return () => ctx.revert();
  }, [prefersReducedMotion, selectedCategory]);

  return (
    <>
      <PageSEO
        title="Work — ErerTech Concept Studies & Product Architecture"
        description="Explore ErerTech's architectural concept projects across enterprise systems, mobile commerce, and digital service portals."
        path="/work"
        jsonLd={[
          {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: 'ErerTech Work & Concept Studies',
            url: `${COMPANY_CONFIG.website}/work`,
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${COMPANY_CONFIG.website}/` },
              {
                '@type': 'ListItem',
                position: 2,
                name: 'Work',
                item: `${COMPANY_CONFIG.website}/work`,
              },
            ],
          },
        ]}
      />

      <section className="border-b border-[var(--border)]">
        <div className="erer-container py-14 sm:py-28">
          <SectionLabel text="PORTFOLIO & STUDIES" showIndicator />
          <h1 className="type-page mt-6 max-w-4xl">
            Ideas turned into reality<span className="text-[var(--accent)]">.</span>
          </h1>
          <p className="type-body-lg text-[var(--text)] mt-7 max-w-2xl">
            To maintain strict accuracy, our initial showcase presents clearly marked
            concept projects illustrating ErerTech&apos;s interface craft and systems
            architecture. Verified client case studies are published only with explicit
            client approval.
          </p>

          {/* Interactive category filter controls */}
          <div
            role="group"
            aria-label="Filter projects by discipline"
            className="mt-10 sm:mt-12 flex flex-wrap gap-x-5 sm:gap-x-8 gap-y-1 border-b border-[var(--border)]"
          >
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedCategory(cat)}
                  className={`relative min-h-[44px] inline-flex items-center pb-2 sm:pb-4 text-xs sm:text-sm font-medium whitespace-nowrap transition-colors duration-200 ${
                    active
                      ? 'text-[var(--foreground)]'
                      : 'text-[var(--muted)] hover:text-[var(--foreground)]'
                  }`}
                >
                  {cat}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-[var(--accent)]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="erer-section border-b border-[var(--border)]">
        <div ref={listRef} className="erer-container">
          {visibleProjects.length === 0 ? (
            <div className="border-t border-b border-[var(--border)] py-14 text-center max-w-xl mx-auto">
              <div className="type-tech text-[var(--accent-text)]">NO PUBLISHED ENTRIES</div>
              <p className="text-base text-[var(--text)] mt-3">
                No projects match this category right now.
              </p>
              <button
                type="button"
                onClick={() => setSelectedCategory('All')}
                className="mt-6 min-h-[44px] inline-flex items-center editorial-link text-sm font-medium text-[var(--foreground)] hover:text-[var(--accent-text)]"
              >
                Show all studies
              </button>
            </div>
          ) : (
            <div className="space-y-14 sm:space-y-20">
              {visibleProjects.map((project, idx) => (
                <article
                  key={project.slug}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center pb-12 sm:pb-16 border-b border-[var(--border)] last:border-b-0 last:pb-0"
                >
                  <Link
                    to={`/work/${project.slug}`}
                    className={`lg:col-span-7 block group ${idx % 2 === 1 ? 'lg:order-2' : ''}`}
                  >
                    <div data-parallax-frame className="overflow-hidden">
                      <div data-parallax-media className="md:will-change-transform">
                        <div className="md:scale-[1.06] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] md:group-hover:scale-[1.08]">
                          <ProjectVisualStudy
                            visualType={project.visualType}
                            className="min-h-[240px] sm:min-h-[390px]"
                          />
                        </div>
                      </div>
                    </div>
                  </Link>

                  <div className={`lg:col-span-5 ${idx % 2 === 1 ? 'lg:order-1' : ''}`}>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 type-tech text-[var(--muted)]">
                      <span className="text-[var(--accent-text)]">
                        {project.isConcept ? 'Concept project' : project.year}
                      </span>
                      <span aria-hidden="true">/</span>
                      <span>{project.category}</span>
                    </div>

                    <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.025em] mt-4">
                      <Link
                        to={`/work/${project.slug}`}
                        className="hover:text-[var(--accent-text)] transition-colors duration-200"
                      >
                        {project.title}
                      </Link>
                    </h2>

                    <p className="text-base text-[var(--text)] mt-4 leading-relaxed">
                      {project.description}
                    </p>

                    <div className="mt-5 text-xs font-mono-tech text-[var(--muted)]">
                      {project.technologies.join(' · ')}
                    </div>

                    <div className="mt-8">
                      <Link
                        to={`/work/${project.slug}`}
                        className="group editorial-link text-sm font-medium text-[var(--foreground)] hover:text-[var(--accent-text)] transition-colors duration-200"
                      >
                        <span>View full study</span>
                        <DirectionalArrow direction="up-right" className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <ContactCtaSection />
    </>
  );
}
