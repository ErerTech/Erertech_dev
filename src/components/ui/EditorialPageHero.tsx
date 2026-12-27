import type { ReactNode } from 'react';
import { EditorialImage } from './EditorialImage';
import { SectionLabel } from './EditorialPrimitives';

interface EditorialPageHeroProps {
  label: string;
  index?: string;
  title: ReactNode;
  description?: ReactNode;
  image?: string;
  children?: ReactNode;
  className?: string;
}

/** Shared photographic header for inner pages, with the existing editorial type system. */
export function EditorialPageHero({
  label,
  index,
  title,
  description,
  image = '/images/hero-studio.jpg',
  children,
  className = '',
}: EditorialPageHeroProps) {
  return (
    <section className={`relative overflow-hidden border-b border-[var(--border)] ${className}`}>
      <div className="absolute inset-0" aria-hidden="true">
        <EditorialImage
          src={image}
          alt=""
          priority
          className="h-full w-full"
          imageClassName="opacity-35"
          objectPosition="center 42%"
        />
      </div>
      <div className="absolute inset-0 bg-[var(--background)]/35" aria-hidden="true" />
      <div
        className="absolute inset-0"
        aria-hidden="true"
        style={{
          background:
            'linear-gradient(90deg, var(--background) 0%, color-mix(in srgb, var(--background) 68%, transparent) 62%, color-mix(in srgb, var(--background) 18%, transparent) 100%)',
        }}
      />
      <div className="erer-container relative z-10 py-16 sm:py-24 lg:py-28">
        <SectionLabel index={index} text={label} showIndicator />
        <h1 className="type-page mt-6 max-w-5xl">{title}</h1>
        {description && (
          <div className="type-body-lg text-[var(--text)] mt-7 max-w-2xl">{description}</div>
        )}
        {children}
      </div>
    </section>
  );
}
