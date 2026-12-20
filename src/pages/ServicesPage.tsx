import { Link } from 'react-router-dom';
import { COMPANY_CONFIG } from '../config/company';
import { APPROACH_STEPS } from '../data/approach';
import { SERVICES } from '../data/services';
import { ServiceIllustration } from '../components/graphics/TechnicalIllustrations';
import { ContactCtaSection } from '../components/sections/ContactCtaSection';
import { PageSEO } from '../components/seo/PageSEO';
import { DirectionalArrow, SectionLabel } from '../components/ui/EditorialPrimitives';

export function ServicesPage() {
  return (
    <>
      <PageSEO
        title="Services — ErerTech Software Engineering & Digital Solutions"
        description="Explore ErerTech's six core services: custom software development, websites, mobile apps, enterprise systems, technology consulting, and cybersecurity."
        path="/services"
        jsonLd={[
          {
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            name: 'ErerTech Core Engineering Services',
            itemListElement: SERVICES.map((svc, idx) => ({
              '@type': 'ListItem',
              position: idx + 1,
              name: svc.name,
              url: `${COMPANY_CONFIG.website}${svc.route}`,
            })),
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${COMPANY_CONFIG.website}/` },
              {
                '@type': 'ListItem',
                position: 2,
                name: 'Services',
                item: `${COMPANY_CONFIG.website}/services`,
              },
            ],
          },
        ]}
      />

      <section className="border-b border-[var(--border)]">
        <div className="erer-container py-20 sm:py-28 lg:py-32">
          <SectionLabel text="CAPABILITIES" showIndicator />
          <h1 className="type-page mt-6 max-w-5xl">
            Engineering disciplines built to work together
            <span className="text-[var(--accent)]">.</span>
          </h1>
          <p className="type-body-lg text-[var(--text)] mt-8 max-w-2xl">
            Each service can be engaged independently or combined into an end-to-end
            product, platform, and security delivery program.
          </p>
        </div>
      </section>

      {/* Editorial Service Chapters */}
      <section className="border-b border-[var(--border)]">
        <div className="erer-container divide-y divide-[var(--border)]">
          {SERVICES.map((service) => (
            <article
              key={service.slug}
              className="py-16 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center"
            >
              <div className="lg:col-span-7">
                <div className="inline-flex items-center gap-3 type-tech text-[var(--muted)]">
                  <span className="text-[var(--accent-text)] font-medium">{service.number}</span>
                  <span>DISCIPLINE</span>
                </div>
                <h2 className="font-display text-3xl sm:text-5xl font-medium tracking-[-0.03em] mt-4">
                  <Link
                    to={service.route}
                    className="hover:text-[var(--accent-text)] transition-colors"
                  >
                    {service.name}
                  </Link>
                </h2>
                <p className="type-body-lg text-[var(--text)] mt-5 max-w-2xl">
                  {service.heroSubtitle}
                </p>

                <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 border-t border-[var(--border)] pt-6">
                  {service.capabilities.map((cap) => (
                    <div
                      key={cap.title}
                      className="text-sm text-[var(--text)] flex items-baseline gap-2.5"
                    >
                      <span className="font-mono-tech text-xs text-[var(--accent-text)]">
                        —
                      </span>
                      <span>{cap.title}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-8">
                  <Link
                    to={service.route}
                    className="group editorial-link text-sm sm:text-[15px] font-medium text-[var(--foreground)] hover:text-[var(--accent-text)] transition-colors"
                  >
                    <span>Explore {service.name}</span>
                    <DirectionalArrow direction="up-right" className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5 lg:border-l lg:border-[var(--border)] lg:pl-10">
                <Link
                  to={service.route}
                  className="group block py-2"
                >
                  <div className="flex items-center justify-between type-tech text-[var(--muted)] pb-4 border-b border-[var(--border)]">
                    <span>SCHEMATIC PLATE</span>
                    <span className="text-[var(--accent-text)]">{service.number}</span>
                  </div>
                  <div className="py-6 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-1">
                    <ServiceIllustration
                      variant={service.illustrationKey}
                      className="w-full h-auto text-[var(--foreground)]"
                    />
                  </div>
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* How Engagements Run */}
      <section className="erer-section border-b border-[var(--border)]">
        <div className="erer-container">
          <SectionLabel text="ENGAGEMENT MODEL" />
          <h2 className="type-section mt-4 mb-14">Clear execution from day one.</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-12 border-t border-[var(--border)] pt-12">
            {APPROACH_STEPS.map((step) => (
              <div key={step.number} className="pb-8 border-b border-[var(--border)]">
                <div className="font-mono-tech text-xs text-[var(--accent-text)] tracking-widest">
                  {step.number}
                </div>
                <h3 className="font-display text-2xl font-medium mt-3 tracking-[-0.02em]">
                  {step.title}
                </h3>
                <p className="text-sm sm:text-base text-[var(--text)] mt-3 leading-relaxed">
                  {step.summary}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ContactCtaSection />
    </>
  );
}
