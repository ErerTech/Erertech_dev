import { useState } from 'react';
import {
  TECHNOLOGY_CATEGORIES,
  TECHNOLOGY_ECOSYSTEM_NOTE,
} from '../../data/technologies';
import { ActionLink, SectionLabel } from '../ui/EditorialPrimitives';
import { EditorialImage } from '../ui/EditorialImage';

const TECHNOLOGY_IMAGES: Record<string, { src: string; alt: string }> = {
  frontend: { src: '/images/service-web.jpg', alt: 'Designers crafting a responsive frontend experience' },
  backend: { src: '/images/service-software.jpg', alt: 'Engineers building resilient backend services' },
  mobile: { src: '/images/service-mobile.jpg', alt: 'A mobile product experience in a contemporary city' },
  database: { src: '/images/project-enterprise.jpg', alt: 'Connected data operations in a modern enterprise environment' },
  cloud: { src: '/images/project-enterprise.jpg', alt: 'Scalable cloud operations in a modern infrastructure setting' },
  devops: { src: '/images/service-enterprise.jpg', alt: 'A delivery team reviewing repeatable deployment operations' },
  design: { src: '/images/service-web.jpg', alt: 'Designers refining an accessible digital interface' },
  security: { src: '/images/service-cybersecurity.jpg', alt: 'A security analyst monitoring a modern operations workspace' },
};

export function TechnologySection() {
  const [selectedId, setSelectedId] = useState<string>(TECHNOLOGY_CATEGORIES[0].id);
  const current =
    TECHNOLOGY_CATEGORIES.find((c) => c.id === selectedId) ?? TECHNOLOGY_CATEGORIES[0];

  return (
    <section
      aria-labelledby="technology-heading"
      className="erer-section border-b border-[var(--border)]"
    >
      <div className="erer-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-14 sm:mb-20">
          <div className="lg:col-span-7">
            <SectionLabel index="07" text="ENGINEERING" showIndicator />
            <h2 id="technology-heading" className="type-section mt-5">
              The right technology for the right problem
              <span className="text-[var(--accent)]">.</span>
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-sm sm:text-base text-[var(--text)] leading-relaxed max-w-lg lg:ml-auto">
              {TECHNOLOGY_ECOSYSTEM_NOTE}
            </p>
          </div>
        </div>

        {/* Hairline editorial discipline tabs (zero button boxes, >=44px tap height) */}
        <div
          role="tablist"
          aria-label="Technology disciplines"
          className="flex flex-wrap gap-x-5 sm:gap-x-8 gap-y-1 border-b border-[var(--border)]"
        >
          {TECHNOLOGY_CATEGORIES.map((category) => {
            const active = category.id === current.id;
            return (
              <button
                key={category.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedId(category.id)}
                className={`relative min-h-[44px] inline-flex items-center pb-3 pt-2 text-sm sm:text-[15px] font-medium whitespace-nowrap transition-colors -mb-px border-b-2 ${
                  active
                    ? 'border-[var(--accent)] text-[var(--foreground)]'
                    : 'border-transparent text-[var(--muted)] hover:text-[var(--foreground)]'
                }`}
              >
                {category.label}
              </button>
            );
          })}
        </div>

        {/* Active discipline specification ledger */}
        <div role="tabpanel" className="pt-12 sm:pt-14 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-4">
            <div className="type-tech text-[var(--accent-text)]">
              {current.label.toUpperCase()} DISCIPLINE
            </div>
            <h3 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.03em] mt-3">
              {current.label}
            </h3>
            <p className="type-body-lg text-[var(--text)] mt-4 max-w-sm">
              {current.description}
            </p>
            <EditorialImage
              key={current.id}
              src={TECHNOLOGY_IMAGES[current.id]?.src ?? '/images/hero-studio.jpg'}
              alt={TECHNOLOGY_IMAGES[current.id]?.alt ?? 'ErerTech engineers collaborating in the studio'}
              ratio="16 / 10"
              className="mt-7 w-full"
            />
            <div className="mt-9">
              <ActionLink to="/technologies" variant="text" icon="up-right">
                Explore technologies
              </ActionLink>
            </div>
          </div>

          <div className="lg:col-span-8 border-t border-[var(--border)] divide-y divide-[var(--border)]">
            {current.items.map((item, idx) => (
              <div
                key={item.name}
                className="editorial-row group py-5 sm:py-6 grid grid-cols-12 gap-4 items-baseline transition-colors"
              >
                <span className="col-span-2 sm:col-span-1 font-mono-tech text-xs text-[var(--muted)] group-hover:text-[var(--accent-text)] transition-colors">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <div className="col-span-10 sm:col-span-5 font-display text-xl sm:text-2xl font-medium tracking-[-0.02em] text-[var(--foreground)] transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1.5">
                  {item.name}
                </div>
                <div className="col-span-10 col-start-3 sm:col-span-6 sm:col-start-auto text-sm text-[var(--muted)] sm:text-right">
                  {item.role}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
