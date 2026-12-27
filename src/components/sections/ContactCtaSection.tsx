import { ActionLink } from '../ui/EditorialPrimitives';
import { EditorialImage } from '../ui/EditorialImage';

export function ContactCtaSection() {
  return (
    <section
      aria-labelledby="contact-cta-heading"
      className="relative overflow-hidden py-16 sm:py-32 lg:py-44"
    >
      <div className="absolute inset-0" aria-hidden="true">
        <EditorialImage
          src="/images/hero-studio.jpg"
          alt=""
          className="h-full w-full"
          imageClassName="opacity-30"
          objectPosition="center 45%"
        />
      </div>
      <div className="absolute inset-0 bg-[var(--background)]/45" aria-hidden="true" />
      <div
        className="absolute inset-0"
        aria-hidden="true"
        style={{
          background:
            'linear-gradient(90deg, var(--background) 0%, color-mix(in srgb, var(--background) 70%, transparent) 58%, color-mix(in srgb, var(--background) 20%, transparent) 100%)',
        }}
      />

      <div className="erer-container relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-end">
          <div className="lg:col-span-8">
            <div className="type-tech text-[var(--muted)] mb-6 flex items-center gap-3">
              <span className="inline-block w-1.5 h-1.5 bg-[var(--accent)]" aria-hidden="true" />
              <span>START A PROJECT</span>
            </div>
            <h2 id="contact-cta-heading" className="type-hero text-[var(--foreground)]">
              <span className="block">Let&apos;s build</span>
              <span className="block">
                what&apos;s next<span className="text-[var(--accent)]">.</span>
              </span>
            </h2>
          </div>

          <div className="lg:col-span-4 space-y-9 lg:pb-2">
            <p className="type-body-lg text-[var(--text)]">
              Have an idea, a challenge or a project in mind? Let&apos;s explore what we can
              build together.
            </p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
              <ActionLink to="/start-project" variant="primary" icon="up-right">
                Start a conversation
              </ActionLink>
              <ActionLink to="/contact" variant="secondary" icon="up-right">
                Contact us
              </ActionLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
