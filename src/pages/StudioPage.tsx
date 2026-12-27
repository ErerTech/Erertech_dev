import { COMPANY_CONFIG } from '../config/company';
import { APPROACH_STEPS } from '../data/approach';
import { STUDIO_PRINCIPLES } from '../data/careers';
import { EditorialImage } from '../components/ui/EditorialImage';
import { PageSEO } from '../components/seo/PageSEO';
import { ActionLink, SectionLabel } from '../components/ui/EditorialPrimitives';
import { useAddisAbabaTime } from '../hooks/useUtilities';

export function StudioPage() {
  const addisTime = useAddisAbabaTime();

  return (
    <>
      <PageSEO
        title="Studio — ErerTech Software Engineering in Addis Ababa"
        description="Learn about ErerTech, our engineering philosophy, values, approach, and mission from Addis Ababa, Ethiopia."
        path="/studio"
        jsonLd={[
          {
            '@context': 'https://schema.org',
            '@type': 'AboutPage',
            name: 'About ErerTech Studio',
            url: `${COMPANY_CONFIG.website}/studio`,
            description: COMPANY_CONFIG.intro,
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${COMPANY_CONFIG.website}/` },
              {
                '@type': 'ListItem',
                position: 2,
                name: 'Studio',
                item: `${COMPANY_CONFIG.website}/studio`,
              },
            ],
          },
        ]}
      />

      {/* Hero */}
      <section className="relative border-b border-[var(--border)] overflow-hidden">
        <div className="absolute inset-0">
          <EditorialImage
            src="/images/hero-studio.jpg"
            alt=""
            priority
            className="h-full w-full"
            imageClassName="opacity-40"
            objectPosition="center 42%"
          />
        </div>
        <div
          className="absolute inset-0"
          aria-hidden="true"
          style={{
            background:
              'linear-gradient(90deg, var(--background) 0%, color-mix(in srgb, var(--background) 72%, transparent) 58%, color-mix(in srgb, var(--background) 28%, transparent) 100%)',
          }}
        />
        <div className="erer-container relative z-10 py-20 sm:py-28 lg:py-36">
          <SectionLabel text="THE STUDIO" showIndicator />
          <h1 className="type-page mt-6 max-w-5xl">
            <span className="block">Local roots.</span>
            <span className="block">
              Global ambition<span className="text-[var(--accent)]">.</span>
            </span>
          </h1>
          <p className="type-body-lg text-[var(--text)] mt-8 max-w-2xl">
            {COMPANY_CONFIG.intro}
          </p>
        </div>
      </section>

      {/* Our Story, Mission & Vision */}
      <section className="erer-section border-b border-[var(--border)]">
        <div className="erer-container grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-4">
            <SectionLabel index="01" text="PERSPECTIVE" />
            <h2 className="type-sub mt-4">Why ErerTech exists.</h2>
          </div>

          <div className="lg:col-span-8 space-y-8">
            <p className="font-display text-2xl sm:text-3xl leading-[1.3] tracking-[-0.02em]">
              Organizations across Ethiopia and beyond need software partners who pair
              disciplined architecture with clear product thinking.
            </p>
            <p className="type-body-lg text-[var(--text)] leading-relaxed max-w-2xl">
              Too many digital projects fail not because technology is lacking, but because
              discovery is rushed, security is postponed, or design is treated as decoration
              rather than clarity. ErerTech was established to practice software engineering
              as a careful craft—from problem framing through long-term operation.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-10 sm:gap-12 pt-10 mt-10 border-t border-[var(--border)]">
              <div className="space-y-4">
                <div className="type-tech text-[var(--accent-text)]">MISSION</div>
                <p className="text-base text-[var(--text)] leading-relaxed">
                  Design, engineer, and secure reliable digital products and enterprise
                  systems that help ambitious organizations operate with clarity and
                  confidence.
                </p>
              </div>
              <div className="space-y-4 sm:border-l sm:border-[var(--border)] sm:pl-10">
                <div className="type-tech text-[var(--accent-text)]">VISION</div>
                <p className="text-base text-[var(--text)] leading-relaxed">
                  Establish an enduring, internationally respected software engineering
                  studio built in Addis Ababa—recognized for technical depth, design
                  restraint, and lasting system quality.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Engineering Philosophy & Values */}
      <section className="erer-section border-b border-[var(--border)]">
        <div className="erer-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-16">
            <div className="lg:col-span-5">
              <SectionLabel index="02" text="ENGINEERING PHILOSOPHY" />
              <h2 className="type-section mt-4">How we think about craft.</h2>
            </div>
            <div className="lg:col-span-5 lg:col-start-8 flex items-end">
              <p className="type-body-lg text-[var(--text)]">
                Our values guide architectural decisions, code reviews, client
                communication, and interface design across every engagement.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-14 gap-y-12 border-t border-[var(--border)] pt-12">
            {STUDIO_PRINCIPLES.map((principle) => (
              <div
                key={principle.number}
                className="pb-10 border-b border-[var(--border)] flex flex-col justify-between"
              >
                <div className="font-mono-tech text-xs text-[var(--accent-text)] tracking-widest">
                  {principle.number}
                </div>
                <div className="mt-5">
                  <h3 className="font-display text-2xl sm:text-3xl font-medium tracking-[-0.02em]">
                    {principle.title}
                  </h3>
                  <p className="text-base text-[var(--text)] mt-4 leading-relaxed max-w-xl">
                    {principle.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Compact Approach Overview */}
      <section className="erer-section border-b border-[var(--border)]">
        <div className="erer-container">
          <SectionLabel index="03" text="DELIVERY METHOD" />
          <h2 className="type-section mt-4 mb-12">Six structured stages.</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-10 border-t border-[var(--border)] pt-10">
            {APPROACH_STEPS.map((step) => (
              <div key={step.number}>
                <div className="font-mono-tech text-xs text-[var(--accent-text)]">
                  {step.number}
                </div>
                <h3 className="font-display text-2xl font-medium mt-2">{step.title}</h3>
                <p className="text-sm sm:text-base text-[var(--text)] mt-3 leading-relaxed">
                  {step.summary}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Addis Ababa Location Block */}
      <section className="bg-[#FF5700] text-[#101010]">
        <div className="erer-container py-20 sm:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
            <div className="lg:col-span-7">
              <div className="type-tech text-[#101010]/75">HEADQUARTERS</div>
              <h2 className="font-display text-4xl sm:text-6xl font-medium tracking-[-0.03em] mt-4 leading-[1.02]">
                Addis Ababa, Ethiopia.
              </h2>
              <p className="text-base sm:text-lg text-[#101010]/85 mt-5 max-w-xl leading-relaxed">
                Operating on East Africa Time ({COMPANY_CONFIG.utcOffsetLabel}), our studio
                collaborates fluently with organizations across Ethiopia, East Africa,
                Europe, the Middle East, and North America.
              </p>
            </div>

            <div className="lg:col-span-5 lg:text-right space-y-6">
              <div className="font-mono-tech text-xs tracking-widest uppercase text-[#101010]/80">
                <div>{COMPANY_CONFIG.coordinates}</div>
                <div className="mt-1">LOCAL TIME · {addisTime} EAT</div>
              </div>
              <div className="flex flex-wrap lg:justify-end items-center gap-6">
                <ActionLink to="/start-project" variant="dark-on-orange" icon="up-right">
                  Start a project
                </ActionLink>
                <ActionLink
                  to="/careers"
                  variant="secondary"
                  icon="up-right"
                  className="!px-2 !border-[#101010]/55 !text-[#101010] hover:!border-[#101010] hover:!text-[#101010]"
                >
                  Explore careers
                </ActionLink>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
