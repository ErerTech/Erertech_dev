import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { SERVICES } from '../../data/services';
import { ServiceIllustration } from '../graphics/TechnicalIllustrations';
import { DirectionalArrow, SectionLabel } from '../ui/EditorialPrimitives';
import { AnimatedHeading, InteractiveLink } from '../ui/MotionPrimitives';
import { ServicePreview } from './ServicePreview';

/**
 * Act 03 — What we do (Immersive Indexed Services Showcase).
 *
 * - Oversized full-width editorial rows (01–06) with `data-cursor="service"`.
 * - Smooth desktop pointer-following floating preview plate (`ServicePreview`)
 *   pinned to the right visual corridor so text stays 100% legible.
 * - Mobile displays clean inline technical illustrations with zero hover dependency.
 */
export function ServicesSection() {
  const listRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [previewVisible, setPreviewVisible] = useState<boolean>(false);
  const [previewY, setPreviewY] = useState<number>(0);

  const updatePointerY = (clientY: number) => {
    const container = listRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const plateHeight = 360;
    const rawY = clientY - rect.top - plateHeight * 0.46;
    const maxOffset = Math.max(0, rect.height - plateHeight);
    setPreviewY(Math.max(0, Math.min(maxOffset, rawY)));
  };

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    updatePointerY(event.clientY);
  };

  const handleRowActivate = (index: number, event?: React.MouseEvent<HTMLAnchorElement>) => {
    setActiveIndex(index);
    setPreviewVisible(true);
    if (event) {
      updatePointerY(event.clientY);
    } else if (listRef.current) {
      // Keyboard focus positioning
      const rowHeight = listRef.current.clientHeight / Math.max(SERVICES.length, 1);
      setPreviewY(Math.max(0, index * rowHeight - 40));
    }
  };

  return (
    <section
      aria-labelledby="services-heading"
      className="erer-section border-b border-[var(--border)]"
    >
      <div className="erer-container">
        {/* Section header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-end mb-12 sm:mb-20">
          <div className="lg:col-span-8">
            <SectionLabel index="03" text="WHAT WE DO" showIndicator />
            <AnimatedHeading
              as="h2"
              lines={[
                <span key="services-title" id="services-heading">
                  What we do<span className="text-[var(--accent)]">.</span>
                </span>,
              ]}
              className="type-section mt-4 sm:mt-6"
            />
          </div>

          <div className="lg:col-span-4 lg:text-right flex flex-col lg:items-end gap-3">
            <p className="text-sm sm:text-base text-[var(--muted)] max-w-sm lg:text-right">
              Six specialized engineering disciplines delivered by one cohesive studio.
            </p>
            <InteractiveLink to="/services" icon="up-right" cursor="link">
              Explore all services
            </InteractiveLink>
          </div>
        </div>

        {/* Full-width interactive list + floating desktop preview corridor */}
        <div
          ref={listRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setPreviewVisible(false)}
          className="relative border-t border-[var(--border)]"
        >
          <ServicePreview
            services={SERVICES}
            activeIndex={activeIndex}
            visible={previewVisible}
            pointerY={previewY}
          />

          <div className="divide-y divide-[var(--border)]">
            {SERVICES.map((service, index) => {
              const isSelected = previewVisible && index === activeIndex;
              return (
                <Link
                  key={service.slug}
                  to={service.route}
                  data-cursor="service"
                  data-active={isSelected ? 'true' : 'false'}
                  onMouseEnter={(e) => handleRowActivate(index, e)}
                  onFocus={() => handleRowActivate(index)}
                  className="editorial-row group block py-7 sm:py-10 lg:py-12 border-b border-[var(--border)] transition-colors duration-200"
                >
                  <div className="grid grid-cols-12 gap-4 items-center">
                    {/* Index number */}
                    <span
                      className={`col-span-2 sm:col-span-1 font-mono-tech text-xs sm:text-sm transition-colors duration-200 ${
                        isSelected
                          ? 'text-[var(--accent)]'
                          : 'text-[var(--muted)] group-hover:text-[var(--accent)]'
                      }`}
                    >
                      {service.number}
                    </span>

                    {/* Oversized service title + concise outcome description */}
                    <div className="col-span-8 sm:col-span-9 lg:col-span-7 min-w-0 lg:transition-transform lg:duration-300 lg:ease-[cubic-bezier(0.16,1,0.3,1)] lg:group-hover:translate-x-3">
                      <h3 className="font-display text-[clamp(1.55rem,3.6vw,3.5rem)] font-medium tracking-[-0.036em] leading-[1.02] text-[var(--foreground)] group-hover:text-[var(--accent)] transition-colors duration-200">
                        {service.name}
                      </h3>
                      <p className="text-sm sm:text-base text-[var(--text)] mt-2.5 sm:mt-3.5 max-w-xl leading-relaxed">
                        {service.shortDescription}
                      </p>

                      {/* Mobile inline technical visual */}
                      <div className="lg:hidden mt-5 max-w-[220px] sm:max-w-[280px] text-[var(--foreground)]">
                        <ServiceIllustration
                          variant={service.illustrationKey}
                          className="w-full h-auto"
                        />
                      </div>
                    </div>

                    {/* Right arrow cue (spaced clear of floating preview corridor on desktop) */}
                    <div className="col-span-2 sm:col-span-2 lg:col-span-4 flex items-center justify-end gap-4">
                      <span className="hidden xl:inline type-tech text-[var(--muted)] opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200">
                        Explore
                      </span>
                      <span
                        className={`inline-flex h-11 w-11 items-center justify-center border transition-all duration-200 ${
                          isSelected
                            ? 'border-[var(--accent)] bg-[var(--accent)] text-[#101010]'
                            : 'border-[var(--border)] text-[var(--foreground)] group-hover:border-[var(--accent)] group-hover:bg-[var(--accent)] group-hover:text-[#101010]'
                        }`}
                      >
                        <DirectionalArrow direction="up-right" className="w-4 h-4 sm:w-5 sm:h-5" />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
