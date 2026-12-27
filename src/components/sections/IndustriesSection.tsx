import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { INDUSTRIES, INDUSTRIES_INTRO } from '../../data/industries';
import { IndustryDiagram } from '../graphics/TechnicalIllustrations';
import { ActionLink, SectionLabel } from '../ui/EditorialPrimitives';

export function IndustriesSection() {
  const [openId, setOpenId] = useState<string>(INDUSTRIES[0].id);
  const selectedIndustry =
    INDUSTRIES.find((ind) => ind.id === openId) ?? INDUSTRIES[0];

  return (
    <section
      aria-labelledby="industries-heading"
      className="erer-section border-b border-[var(--border)]"
    >
      <div className="erer-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-16 sm:mb-24">
          <div className="lg:col-span-7">
            <SectionLabel index="07B" text="INDUSTRIES" showIndicator />
            <h2 id="industries-heading" className="type-section mt-5">
              Built around your industry<span className="text-[var(--accent)]">.</span>
            </h2>
          </div>
          <div className="lg:col-span-5 flex flex-col lg:items-end gap-5">
            <p className="text-sm sm:text-base text-[var(--text)] lg:text-right max-w-md leading-relaxed">
              {INDUSTRIES_INTRO}
            </p>
            <ActionLink to="/industries" variant="text" icon="up-right">
              Explore all industries
            </ActionLink>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
          {/* Interactive editorial accordion */}
          <div className="lg:col-span-7 border-t border-[var(--border)]">
            {INDUSTRIES.map((industry, index) => {
              const isOpen = industry.id === openId;
              const panelId = `industry-panel-${industry.id}`;
              return (
                <div
                  key={industry.id}
                  data-active={isOpen ? 'true' : 'false'}
                  className="editorial-row border-b border-[var(--border)]"
                >
                  <h3>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenId(industry.id)}
                      className="w-full py-6 sm:py-7 flex items-center justify-between gap-4 text-left group"
                    >
                      <span className="flex items-baseline gap-5">
                        <span
                          className={`font-mono-tech text-xs transition-colors ${
                            isOpen
                              ? 'text-[var(--accent-text)]'
                              : 'text-[var(--muted)] group-hover:text-[var(--accent-text)]'
                          }`}
                        >
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <span
                          className={`font-display text-xl sm:text-[1.7rem] font-medium tracking-[-0.025em] transition-colors ${
                            isOpen
                              ? 'text-[var(--accent-text)]'
                              : 'text-[var(--foreground)] group-hover:text-[var(--accent-text)]'
                          }`}
                        >
                          {industry.name}
                        </span>
                      </span>
                      {isOpen ? (
                        <Minus
                          className="w-4 h-4 text-[var(--accent-text)] shrink-0"
                          aria-hidden="true"
                        />
                      ) : (
                        <Plus
                          className="w-4 h-4 text-[var(--muted)] group-hover:text-[var(--foreground)] shrink-0"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  </h3>

                  {isOpen && (
                    <div id={panelId} className="pb-7 pl-9 sm:pl-11 pr-4">
                      <p className="text-sm sm:text-base text-[var(--text)] leading-relaxed max-w-xl">
                        {industry.summary}
                      </p>
                      <ul className="mt-5 space-y-2">
                        {industry.opportunities.map((opp) => (
                          <li
                            key={opp}
                            className="text-sm text-[var(--muted)] flex items-baseline gap-3"
                          >
                            <span className="text-[var(--accent-text)] font-mono-tech text-xs">
                              →
                            </span>
                            <span>{opp}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Adaptive unboxed industry photography column */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 lg:border-l lg:border-[var(--border)] lg:pl-10">
            <IndustryDiagram
              industry={selectedIndustry}
              index={INDUSTRIES.findIndex((i) => i.id === selectedIndustry.id) + 1}
              total={INDUSTRIES.length}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
