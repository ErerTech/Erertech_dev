import { useState } from 'react';
import { MARQUEE_ITEMS } from '../../data/navigation';
import { MountainSeparator } from '../ui/BrandLogo';

export function MarqueeSection() {
  const [paused, setPaused] = useState(false);

  const renderTrack = (copyIndex: number) => (
    <div
      key={copyIndex}
      className="flex items-center shrink-0"
      aria-hidden={copyIndex === 1}
    >
      {MARQUEE_ITEMS.map((item) => (
        <div key={`${copyIndex}-${item}`} className="flex items-center shrink-0">
          <span className="font-display text-xs sm:text-sm font-medium tracking-[0.18em] uppercase text-[var(--foreground)] px-7 sm:px-11 whitespace-nowrap">
            {item}
          </span>
          <MountainSeparator className="w-4 h-3 text-[var(--accent)]" />
        </div>
      ))}
    </div>
  );

  return (
    <section
      aria-label="Core engineering disciplines"
      className={`border-y border-[var(--border)] bg-[var(--background)] marquee-wrap overflow-hidden ${
        paused ? 'marquee-paused' : ''
      }`}
    >
      <div className="relative flex items-center py-5 sm:py-6">
        <div className="animate-marquee">
          {renderTrack(0)}
          {renderTrack(1)}
        </div>

        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-pressed={paused}
          aria-label={paused ? 'Resume discipline ticker' : 'Pause discipline ticker'}
          className="sr-only focus:not-sr-only focus:absolute focus:right-4 focus:z-10 focus:px-3 focus:py-1 focus:bg-[var(--background)] focus:border focus:border-[var(--border)] type-tech"
        >
          {paused ? 'Resume' : 'Pause'}
        </button>
      </div>
    </section>
  );
}
