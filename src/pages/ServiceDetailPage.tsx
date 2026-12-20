import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Minus, Plus } from 'lucide-react';
import { COMPANY_CONFIG } from '../config/company';
import { SERVICES, getServiceBySlug } from '../data/services';
import { ServiceIllustration } from '../components/graphics/TechnicalIllustrations';
import { PageSEO } from '../components/seo/PageSEO';
import {
  ActionLink,
  DirectionalArrow,
  SectionLabel,
} from '../components/ui/EditorialPrimitives';
import { NotFoundPage } from './NotFoundPage';

export function ServiceDetailPage({ slug }: { slug: string }) {
  const service = getServiceBySlug(slug);
  const [openFaq, setOpenFaq] = useState<number>(0);

  useEffect(() => {
    setOpenFaq(0);
  }, [slug]);

  if (!service) {
    return <NotFoundPage />;
  }

  const related = service.relatedSlugs
    .map((s) => SERVICES.find((item) => item.slug === s))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  return (
    <>
      <PageSEO
        title={`${service.name} — ErerTech`}
        description={service.heroSubtitle}
        path={service.route}
        jsonLd={[
          {
            '@context': 'https://schema.org',
            '@type': 'Service',
            name: service.name,
            description: service.heroSubtitle,
            provider: {
              '@type': 'Organization',
              name: COMPANY_CONFIG.name,
              url: COMPANY_CONFIG.website,
            },
            areaServed: ['Ethiopia', 'East Africa', 'Worldwide'],
          },
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: service.faqs.map((faq) => ({
              '@type': 'Question',
              name: faq.question,
              acceptedAnswer: {
                '@type': 'Answer',
                text: faq.answer,
              },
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
              {
                '@type': 'ListItem',
                position: 3,
                name: service.name,
                item: `${COMPANY_CONFIG.website}${service.route}`,
              },
            ],
          },
        ]}
      />

      {/* Service Hero */}
      <section className="border-b border-[var(--border)]">
        <div className="erer-container py-16 sm:py-24 lg:py-28">
          <Link
            to="/services"
            className="inline-flex items-center gap-2 type-tech text-[var(--muted)] hover:text-[var(--foreground)] transition-colors mb-10"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>ALL SERVICES</span>
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-7">
              <SectionLabel index={service.number} text={service.name.toUpperCase()} showIndicator />
              <h1 className="type-page mt-5">{service.heroTitle}</h1>
              <p className="type-body-lg text-[var(--text)] mt-7 max-w-2xl">
                {service.heroSubtitle}
              </p>
              <div className="mt-9 flex flex-wrap items-center gap-6">
                <ActionLink
                  to={`/start-project?service=${service.slug}`}
                  variant="primary"
                  icon="up-right"
                >
                  Discuss a {service.shortName.toLowerCase()} project
                </ActionLink>
                <ActionLink
                  to={`/contact?service=${service.slug}`}
                  variant="secondary"
                  icon="up-right"
                >
                  Speak with our team
                </ActionLink>
              </div>
            </div>

            <div className="lg:col-span-5 lg:border-l lg:border-[var(--border)] lg:pl-10">
              <div className="flex items-center justify-between type-tech text-[var(--muted)] pb-4 border-t-2 border-t-[var(--accent)] pt-4 border-b border-b-[var(--border)]">
                <span>TECHNICAL ARCHITECTURE</span>
                <span className="text-[var(--accent-text)]">{service.number}</span>
              </div>
              <div className="my-7 text-[var(--foreground)]">
                <ServiceIllustration variant={service.illustrationKey} />
              </div>
              <div className="pt-4 border-t border-[var(--border)] type-tech text-[var(--muted)]">
                {service.tagline}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Overview & Business Challenges */}
      <section className="erer-section border-b border-[var(--border)]">
        <div className="erer-container grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-6 space-y-6">
            <SectionLabel text="OVERVIEW" />
            <h2 className="type-sub">Designed around operational reality.</h2>
            {service.overview.map((paragraph) => (
              <p key={paragraph} className="type-body-lg text-[var(--text)]">
                {paragraph}
              </p>
            ))}
          </div>

          <div className="lg:col-span-5 lg:col-start-8">
            <SectionLabel text="CHALLENGES WE ADDRESS" />
            <ul className="mt-6 border-t border-[var(--border)] divide-y divide-[var(--border)]">
              {service.challenges.map((challenge, idx) => (
                <li key={challenge} className="py-5 flex items-baseline gap-4">
                  <span className="font-mono-tech text-xs text-[var(--accent-text)] shrink-0">
                    0{idx + 1}
                  </span>
                  <span className="text-base text-[var(--text)] leading-relaxed">
                    {challenge}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Capabilities Matrix */}
      <section className="erer-section border-b border-[var(--border)]">
        <div className="erer-container">
          <SectionLabel text="CAPABILITIES" />
          <h2 className="type-section mt-4 mb-14">What we deliver.</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-10 gap-y-12 border-t border-[var(--border)] pt-10">
            {service.capabilities.map((cap, idx) => (
              <div
                key={cap.title}
                className="pb-8 border-b border-[var(--border)] flex flex-col justify-between"
              >
                <div className="font-mono-tech text-xs text-[var(--accent-text)] tracking-widest">
                  {String(idx + 1).padStart(2, '0')}
                </div>
                <div className="mt-6">
                  <h3 className="font-display text-xl font-medium tracking-[-0.015em]">
                    {cap.title}
                  </h3>
                  <p className="text-sm text-[var(--text)] mt-3 leading-relaxed">
                    {cap.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Approach & Benefits */}
      <section className="erer-section border-b border-[var(--border)]">
        <div className="erer-container grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7">
            <SectionLabel text="EXECUTION APPROACH" />
            <h2 className="type-sub mt-4 mb-8">How we run {service.name.toLowerCase()} engagements.</h2>
            <div className="border-t border-[var(--border)] divide-y divide-[var(--border)]">
              {service.approach.map((stage) => (
                <div key={stage.step} className="py-6 grid grid-cols-1 sm:grid-cols-12 gap-4">
                  <div className="sm:col-span-4 font-mono-tech text-xs text-[var(--accent-text)] uppercase">
                    {stage.step}
                  </div>
                  <div className="sm:col-span-8 text-base text-[var(--text)] leading-relaxed">
                    {stage.detail}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 lg:col-start-9 space-y-10">
            <div>
              <SectionLabel text="BUSINESS OUTCOMES" />
              <ul className="mt-6 space-y-4">
                {service.benefits.map((benefit) => (
                  <li
                    key={benefit}
                    className="flex items-baseline gap-3 text-base text-[var(--text)]"
                  >
                    <span className="w-2 h-2 bg-[var(--accent)] shrink-0 mt-2" />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-8 border-t border-[var(--border)]">
              <SectionLabel text="REPRESENTATIVE TECHNOLOGIES" />
              <p className="text-sm text-[var(--muted)] mt-3 leading-relaxed">
                {service.technologiesNote}
              </p>
              <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs font-mono-tech text-[var(--foreground)]">
                {service.suggestedTechnologies.map((tech, idx) => (
                  <span key={tech}>
                    {tech}
                    {idx < service.suggestedTechnologies.length - 1 ? ' ·' : ''}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="erer-section border-b border-[var(--border)]">
        <div className="erer-container grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4">
            <SectionLabel text="QUESTIONS" />
            <h2 className="type-sub mt-4">Frequently asked.</h2>
          </div>

          <div className="lg:col-span-8 border-t border-[var(--border)]">
            {service.faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.question} className="border-b border-[var(--border)]">
                  <h3>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      className="w-full py-6 flex items-center justify-between gap-4 text-left"
                    >
                      <span className="font-display text-lg sm:text-xl font-medium">
                        {faq.question}
                      </span>
                      {isOpen ? (
                        <Minus className="w-4 h-4 text-[var(--accent-text)] shrink-0" />
                      ) : (
                        <Plus className="w-4 h-4 text-[var(--muted)] shrink-0" />
                      )}
                    </button>
                  </h3>
                  {isOpen && (
                    <p className="pb-6 text-base text-[var(--text)] leading-relaxed max-w-3xl">
                      {faq.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Related Services + CTA */}
      <section className="erer-section">
        <div className="erer-container">
          <div className="flex flex-wrap items-end justify-between gap-6 mb-10">
            <div>
              <SectionLabel text="RELATED CAPABILITIES" />
              <h2 className="type-sub mt-3">Often paired with {service.name}.</h2>
            </div>
            <ActionLink
              to={`/start-project?service=${service.slug}`}
              variant="primary"
              icon="up-right"
            >
              Start a project
            </ActionLink>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-x-10 gap-y-10 border-t border-[var(--border)] pt-10">
            {related.map((rel) => (
              <Link
                key={rel.slug}
                to={rel.route}
                className="group editorial-row pb-8 border-b border-[var(--border)] flex flex-col justify-between min-h-[180px]"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono-tech text-xs text-[var(--accent-text)]">
                    {rel.number}
                  </span>
                  <span className="text-[var(--muted)] group-hover:text-[var(--accent-text)] transition-colors duration-200">
                    <DirectionalArrow direction="up-right" className="w-4 h-4" />
                  </span>
                </div>
                <div className="mt-8">
                  <h3 className="font-display text-2xl font-medium group-hover:text-[var(--accent-text)] transition-colors">
                    {rel.name}
                  </h3>
                  <p className="text-sm text-[var(--text)] mt-2.5 leading-relaxed">
                    {rel.shortDescription}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
