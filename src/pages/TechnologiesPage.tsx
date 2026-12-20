import { COMPANY_CONFIG } from '../config/company';
import {
  TECHNOLOGY_CATEGORIES,
  TECHNOLOGY_ECOSYSTEM_NOTE,
} from '../data/technologies';
import { ContactCtaSection } from '../components/sections/ContactCtaSection';
import { PageSEO } from '../components/seo/PageSEO';
import { SectionLabel } from '../components/ui/EditorialPrimitives';

export function TechnologiesPage() {
  return (
    <>
      <PageSEO
        title="Technologies — ErerTech Engineering Stack & Architecture"
        description="Explore the frontend, backend, mobile, database, cloud, DevOps, design, and security engineering ecosystem evaluated by ErerTech."
        path="/technologies"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${COMPANY_CONFIG.website}/` },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Technologies',
              item: `${COMPANY_CONFIG.website}/technologies`,
            },
          ],
        }}
      />

      <section className="border-b border-[var(--border)]">
        <div className="erer-container pt-20 sm:pt-28 pb-12 sm:pb-16">
          <SectionLabel text="ENGINEERING ECOSYSTEM" showIndicator />
          <h1 className="type-page mt-6 max-w-5xl">
            The right technology for the right problem
            <span className="text-[var(--accent)]">.</span>
          </h1>
          <p className="type-body-lg text-[var(--text)] mt-7 max-w-2xl">
            {TECHNOLOGY_ECOSYSTEM_NOTE}
          </p>

          {/* Horizontal discipline jump index */}
          <nav
            aria-label="Technology disciplines index"
            className="mt-12 pt-6 border-t border-[var(--border)] flex flex-wrap gap-x-7 gap-y-3"
          >
            {TECHNOLOGY_CATEGORIES.map((category, idx) => (
              <a
                key={category.id}
                href={`#${category.id}`}
                className="editorial-link text-xs sm:text-sm font-medium text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
              >
                <span className="font-mono-tech text-[11px] text-[var(--accent-text)] mr-1.5">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span>{category.label}</span>
              </a>
            ))}
          </nav>
        </div>
      </section>

      <section className="erer-section border-b border-[var(--border)]">
        <div className="erer-container space-y-20">
          {TECHNOLOGY_CATEGORIES.map((category, index) => (
            <div
              key={category.id}
              id={category.id}
              className="scroll-mt-28 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 pb-20 border-b border-[var(--border)] last:border-b-0 last:pb-0 items-start"
            >
              <div className="lg:col-span-4 lg:sticky lg:top-28">
                <div className="inline-flex items-center gap-3 type-tech text-[var(--muted)]">
                  <span className="text-[var(--accent-text)] font-medium">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span>DISCIPLINE</span>
                </div>
                <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.025em] mt-3">
                  {category.label}
                </h2>
                <p className="text-base text-[var(--text)] mt-4 leading-relaxed max-w-sm">
                  {category.description}
                </p>
              </div>

              <div className="lg:col-span-8 border-t border-[var(--border)] divide-y divide-[var(--border)]">
                {category.items.map((item, idx) => (
                  <div
                    key={item.name}
                    className="editorial-row py-5 sm:py-6 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6 items-baseline"
                  >
                    <div className="sm:col-span-1 font-mono-tech text-xs text-[var(--muted)]">
                      {String(idx + 1).padStart(2, '0')}
                    </div>
                    <div className="sm:col-span-5 font-display text-xl sm:text-2xl font-medium tracking-[-0.015em] text-[var(--foreground)]">
                      {item.name}
                    </div>
                    <div className="sm:col-span-6 text-sm sm:text-base text-[var(--text)] sm:text-right">
                      {item.role}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <ContactCtaSection />
    </>
  );
}
