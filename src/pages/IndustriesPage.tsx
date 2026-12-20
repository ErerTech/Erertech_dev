import { useState } from 'react';
import { Link } from 'react-router-dom';
import { COMPANY_CONFIG } from '../config/company';
import { INDUSTRIES, INDUSTRIES_INTRO } from '../data/industries';
import { SERVICES } from '../data/services';
import { IndustryDiagram } from '../components/graphics/TechnicalIllustrations';
import { ContactCtaSection } from '../components/sections/ContactCtaSection';
import { PageSEO } from '../components/seo/PageSEO';
import {
  ActionLink,
  DirectionalArrow,
  SectionLabel,
} from '../components/ui/EditorialPrimitives';

const SECTOR_SERVICE_MAP: Record<string, string[]> = {
  'financial-services': ['software-development', 'enterprise-systems', 'cybersecurity'],
  healthcare: ['software-development', 'web-development', 'cybersecurity'],
  education: ['web-development', 'mobile-development', 'software-development'],
  government: ['web-development', 'enterprise-systems', 'cybersecurity'],
  'retail-ecommerce': ['web-development', 'mobile-development', 'software-development'],
  'transportation-logistics': ['mobile-development', 'software-development', 'enterprise-systems'],
  manufacturing: ['enterprise-systems', 'software-development', 'technology-consulting'],
  'real-estate': ['web-development', 'software-development', 'technology-consulting'],
  agriculture: ['mobile-development', 'software-development', 'technology-consulting'],
  'startups-smes': ['software-development', 'web-development', 'technology-consulting'],
};

export function IndustriesPage() {
  const [activeId, setActiveId] = useState<string>(INDUSTRIES[0].id);
  const activeIndex = Math.max(
    0,
    INDUSTRIES.findIndex((i) => i.id === activeId),
  );
  const current = INDUSTRIES[activeIndex] ?? INDUSTRIES[0];

  const mappedServices = (SECTOR_SERVICE_MAP[current.id] ?? ['software-development'])
    .map((slug) => SERVICES.find((s) => s.slug === slug))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const primaryServiceSlug = mappedServices[0]?.slug ?? 'software-development';

  const handleSelectFromDirectory = (id: string) => {
    setActiveId(id);
    const el = document.getElementById('sector-dossier');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      <PageSEO
        title="Industries — ErerTech Digital Solution Opportunities"
        description="Explore digital engineering opportunities ErerTech supports across financial services, healthcare, education, government, retail, logistics, manufacturing, real estate, agriculture, and SMEs."
        path="/industries"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${COMPANY_CONFIG.website}/` },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Industries',
              item: `${COMPANY_CONFIG.website}/industries`,
            },
          ],
        }}
      />

      {/* Editorial Header + Horizontal 10-Sector Selector Matrix */}
      <section className="border-b border-[var(--border)]">
        <div className="erer-container pt-14 sm:pt-28 pb-10 sm:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8">
              <SectionLabel text="INDUSTRY CAPABILITIES" showIndicator />
              <h1 className="type-page mt-6">
                Built around your industry<span className="text-[var(--accent)]">.</span>
              </h1>
            </div>
            <div className="lg:col-span-4">
              <p className="type-body-lg text-[var(--text)]">{INDUSTRIES_INTRO}</p>
            </div>
          </div>

          {/* 01-10 Quick Sector Index */}
          <div
            role="tablist"
            aria-label="Select industry sector"
            className="mt-14 border-t border-[var(--border)] grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5"
          >
            {INDUSTRIES.map((sector, idx) => {
              const selected = sector.id === current.id;
              return (
                <button
                  key={sector.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls="sector-dossier"
                  onClick={() => setActiveId(sector.id)}
                  className={`group min-w-0 min-h-[60px] text-left py-3.5 sm:py-4 px-2.5 sm:px-4 border-b border-[var(--border)] transition-colors duration-200 relative ${
                    selected
                      ? 'bg-[var(--surface)] text-[var(--foreground)]'
                      : 'text-[var(--muted)] hover:text-[var(--foreground)]'
                  }`}
                >
                  {selected && (
                    <span
                      aria-hidden="true"
                      className="absolute top-0 left-0 right-0 h-[2px] bg-[var(--accent)]"
                    />
                  )}
                  <div className="font-mono-tech text-[11px] text-[var(--accent-text)]">
                    {String(idx + 1).padStart(2, '0')}
                  </div>
                  <div className="font-display text-sm sm:text-[15px] font-medium mt-1.5 leading-snug">
                    {sector.name}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Sector Architectural Dossier */}
      <section
        id="sector-dossier"
        role="tabpanel"
        aria-label={`${current.name} architectural dossier`}
        className="erer-section border-b border-[var(--border)] scroll-mt-24"
      >
        <div className="erer-container grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
          <div className="lg:col-span-7 space-y-10">
            <div>
              <div className="inline-flex items-center gap-3 type-tech text-[var(--muted)]">
                <span className="text-[var(--accent-text)] font-medium">
                  SECTOR {String(activeIndex + 1).padStart(2, '0')} OF{' '}
                  {String(INDUSTRIES.length).padStart(2, '0')}
                </span>
                <span aria-hidden="true">/</span>
                <span>ARCHITECTURAL DOSSIER</span>
              </div>
              <h2 className="type-section mt-4">{current.name}</h2>
              <p className="type-body-lg text-[var(--text)] mt-5 max-w-2xl leading-relaxed">
                {current.summary}
              </p>
            </div>

            <div className="border-t border-[var(--border)] pt-8">
              <div className="type-tech text-[var(--muted)] mb-5">
                DIGITAL ENGINEERING OPPORTUNITIES
              </div>
              <ul className="divide-y divide-[var(--border)] border-t border-b border-[var(--border)]">
                {current.opportunities.map((opp, idx) => (
                  <li key={opp} className="py-4 flex items-baseline gap-4">
                    <span className="font-mono-tech text-xs text-[var(--accent-text)] shrink-0">
                      0{idx + 1}
                    </span>
                    <span className="text-base text-[var(--foreground)] leading-relaxed">
                      {opp}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Mapped ErerTech Disciplines */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-8 pt-2">
              <div className="sm:col-span-5">
                <div className="type-tech text-[var(--muted)] mb-3">ENGINEERING FOCUS</div>
                <div className="space-y-2">
                  {current.focusAreas.map((area) => (
                    <div
                      key={area}
                      className="font-mono-tech text-xs text-[var(--foreground)] flex items-center gap-2.5"
                    >
                      <span className="w-1.5 h-1.5 bg-[var(--accent)] shrink-0" />
                      <span>{area}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="sm:col-span-7 sm:border-l sm:border-[var(--border)] sm:pl-8">
                <div className="type-tech text-[var(--muted)] mb-3">
                  RELEVANT ERERTECH DISCIPLINES
                </div>
                <ul className="space-y-2.5">
                  {mappedServices.map((svc) => (
                    <li key={svc.slug}>
                      <Link
                        to={svc.route}
                        className="group editorial-link text-sm font-medium text-[var(--foreground)] hover:text-[var(--accent-text)] transition-colors"
                      >
                        <span>{svc.name}</span>
                        <DirectionalArrow direction="up-right" className="w-3.5 h-3.5" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="pt-4 flex flex-wrap items-center gap-6">
              <ActionLink
                to={`/start-project?service=${primaryServiceSlug}`}
                variant="primary"
                icon="up-right"
              >
                Scope a {current.name.toLowerCase()} initiative
              </ActionLink>
              <ActionLink to="/contact" variant="secondary" icon="up-right">
                Discuss requirements
              </ActionLink>
            </div>
          </div>

          <div className="lg:col-span-5 lg:border-l lg:border-[var(--border)] lg:pl-10 space-y-8">
            <IndustryDiagram
              industry={current}
              index={activeIndex}
              total={INDUSTRIES.length}
            />
            <p className="pt-5 border-t border-[var(--border)] text-xs text-[var(--muted)] leading-relaxed">
              Accuracy note: Sector dossiers describe software engineering, architecture,
              and security capabilities ErerTech can design and deliver, without implying
              undisclosed commercial client deployments.
            </p>
          </div>
        </div>
      </section>

      {/* Complete 10-Sector Overview Directory */}
      <section className="erer-section border-b border-[var(--border)]">
        <div className="erer-container">
          <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
            <div>
              <SectionLabel text="COMPLETE SECTOR DIRECTORY" />
              <h2 className="type-sub mt-3">All ten domains at a glance.</h2>
            </div>
            <p className="text-sm text-[var(--muted)] max-w-md">
              Select any sector below to load its full technical schematic and mapped
              service disciplines above.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-14 border-t border-[var(--border)]">
            {INDUSTRIES.map((sector, idx) => {
              const isSelected = sector.id === current.id;
              return (
                <article
                  key={sector.id}
                  className="py-8 border-b border-[var(--border)] flex flex-col justify-between gap-5"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono-tech text-xs text-[var(--accent-text)]">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="font-mono-tech text-[11px] uppercase tracking-widest text-[var(--muted)]">
                        {sector.focusAreas.join(' · ')}
                      </span>
                    </div>
                    <h3 className="font-display text-2xl sm:text-3xl font-medium tracking-[-0.02em] mt-3">
                      {sector.name}
                    </h3>
                    <p className="text-sm sm:text-base text-[var(--text)] mt-3 leading-relaxed">
                      {sector.summary}
                    </p>
                  </div>

                  <div>
                    <button
                      type="button"
                      onClick={() => handleSelectFromDirectory(sector.id)}
                      className={`group min-h-[44px] inline-flex items-center editorial-link text-sm font-medium transition-colors ${
                        isSelected
                          ? 'text-[var(--accent-text)]'
                          : 'text-[var(--foreground)] hover:text-[var(--accent-text)]'
                      }`}
                    >
                      <span>{isSelected ? 'Currently viewing dossier' : 'Inspect sector dossier'}</span>
                      <DirectionalArrow direction="up-right" className="w-4 h-4" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <ContactCtaSection />
    </>
  );
}
