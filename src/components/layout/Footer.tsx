import { useEffect, useMemo, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  COMPANY_CONFIG,
  getActiveSocialLinks,
  getConfiguredContactChannels,
  getCopyrightYearRange,
  normalizeOptionalString,
} from '../../config/company';
import { FOOTER_COLUMNS } from '../../data/navigation';
import { useTheme } from '../../hooks/useTheme';
import { useAddisAbabaTime, usePrefersReducedMotion } from '../../hooks/useUtilities';
import { LOGO_LANDMARKS_2D, logoToSvg } from '../../lib/digitalPeaksGeometry';
import { ensureGsapRegistered, gsap } from '../../lib/gsap';
import { MOTION_DURATION, MOTION_EASE, MOTION_STAGGER } from '../../lib/motion';
import { isRouteActive } from '../../lib/routing';
import type { ThemePreference } from '../../types';
import { BrandLogo } from '../ui/BrandLogo';
import { DirectionalArrow, SectionLabel } from '../ui/EditorialPrimitives';
import { InteractiveLink, MagneticButton } from '../ui/MotionPrimitives';

const THEME_OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

const WORDMARK_BOLD = ['E', 'R', 'E', 'R'] as const;
const WORDMARK_LIGHT = ['T', 'E', 'C', 'H'] as const;

/**
 * Oversized architectural ErerTech twin-peak mountain backdrop derived from
 * LOGO_LANDMARKS_2D for the dramatic closing contact manifesto.
 */
function FooterMountainBackdrop() {
  const paths = useMemo(() => {
    const w = 1200;
    const h = 620;
    const m = (pt: { readonly x: number; readonly y: number }) =>
      logoToSvg(pt, w, h, 90, 46);

    const p1L = m(LOGO_LANDMARKS_2D.p1LeftBase);
    const p1A = m(LOGO_LANDMARKS_2D.p1Apex);
    const p1I = m(LOGO_LANDMARKS_2D.p1InnerApex);
    const p1R = m(LOGO_LANDMARKS_2D.p1RightBase);
    const s = m(LOGO_LANDMARKS_2D.saddle);
    const p2A = m(LOGO_LANDMARKS_2D.p2Apex);
    const p2I = m(LOGO_LANDMARKS_2D.p2InnerApex);
    const p2R = m(LOGO_LANDMARKS_2D.p2RightBase);

    return {
      w,
      h,
      outline: `M ${p1L.x} ${p1L.y} L ${p1A.x} ${p1A.y} L ${p1R.x} ${p1R.y} L ${p1I.x} ${p1I.y} Z M ${s.x} ${s.y} L ${p2A.x} ${p2A.y} L ${p2R.x} ${p2R.y} L ${p2I.x} ${p2I.y} Z`,
      ridge: `M ${p1L.x} ${p1L.y} L ${p1A.x} ${p1A.y} L ${s.x} ${s.y} L ${p2A.x} ${p2A.y} L ${p2R.x} ${p2R.y}`,
      p1A,
      p2A,
    };
  }, []);

  return (
    <svg
      viewBox={`0 0 ${paths.w} ${paths.h}`}
      fill="none"
      aria-hidden="true"
      className="pointer-events-none absolute right-[-8%] bottom-[-6%] w-[92%] max-w-[960px] h-auto text-[var(--foreground)] opacity-[0.06] dark:opacity-[0.09]"
    >
      <path d={paths.outline} stroke="currentColor" strokeWidth="1.5" />
      <path d={paths.ridge} stroke="var(--accent)" strokeWidth="2.5" strokeOpacity="0.85" />
      <circle cx={paths.p1A.x} cy={paths.p1A.y} r="5" fill="var(--accent)" />
      <circle cx={paths.p2A.x} cy={paths.p2A.y} r="5" fill="var(--accent)" />
    </svg>
  );
}

/**
 * ImmersiveFooter — Act 09 (Closing Contact Manifesto + Studio Footer + Monumental Wordmark).
 *
 * Exported as both `ImmersiveFooter` and `Footer` for seamless compatibility.
 */
export function ImmersiveFooter() {
  const { pathname } = useLocation();
  const { preference, setPreference } = useTheme();
  const prefersReducedMotion = usePrefersReducedMotion();
  const addisTime = useAddisAbabaTime();
  const ctaRef = useRef<HTMLDivElement | null>(null);
  const wordmarkRef = useRef<HTMLDivElement | null>(null);

  const year = new Date().getFullYear();
  const copyrightYearRange = getCopyrightYearRange(year, COMPANY_CONFIG);
  const activeSocials = getActiveSocialLinks(COMPANY_CONFIG);
  const contactChannels = getConfiguredContactChannels(COMPANY_CONFIG);
  const workingHours = normalizeOptionalString(COMPANY_CONFIG.contact.workingHours);
  const businessRegistration = normalizeOptionalString(COMPANY_CONFIG.legal.businessRegistration);

  const hideClosingManifesto =
    pathname === '/contact' || pathname === '/start-project';

  useEffect(() => {
    if (prefersReducedMotion) return;
    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      if (ctaRef.current) {
        const lines = ctaRef.current.querySelectorAll<HTMLElement>('[data-footer-cta-line]');
        if (lines.length > 0) {
          gsap.fromTo(
            lines,
            { yPercent: 108, opacity: 0 },
            {
              yPercent: 0,
              opacity: 1,
              duration: 0.82,
              stagger: 0.09,
              ease: MOTION_EASE.expo,
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: ctaRef.current,
                start: 'top 80%',
                once: true,
              },
            },
          );
        }
      }

      if (wordmarkRef.current) {
        const chars = wordmarkRef.current.querySelectorAll<HTMLElement>('[data-wordmark-char]');
        if (chars.length > 0) {
          gsap.from(chars, {
            yPercent: 105,
            opacity: 0,
            duration: MOTION_DURATION.reveal + 0.08,
            stagger: MOTION_STAGGER.chars,
            ease: MOTION_EASE.primary,
            immediateRender: false,
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: wordmarkRef.current,
              start: 'top 96%',
              once: true,
            },
          });
        }
      }
    });

    return () => ctx.revert();
  }, [prefersReducedMotion, pathname]);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <footer className="border-t border-[var(--border)] bg-[var(--background)] text-[var(--foreground)]">
      {/* Act 09: Full-Impact Closing Contact Manifesto */}
      {!hideClosingManifesto && (
        <div
          ref={ctaRef}
          className="relative overflow-hidden border-b border-[var(--border)] py-20 sm:py-32 lg:py-40"
        >
          <FooterMountainBackdrop />

          <div className="erer-container relative z-10">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[var(--border)]">
              <SectionLabel index="09" text="START A CONVERSATION" showIndicator />
              <span className="type-tech text-[var(--muted)]">
                {COMPANY_CONFIG.city.toUpperCase()} · {addisTime} EAT
              </span>
            </div>

            <div className="mt-10 sm:mt-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end">
              <div className="lg:col-span-9 min-w-0">
                <h2
                  className="font-display font-medium uppercase tracking-[-0.048em] leading-[0.88] text-[var(--foreground)]"
                  style={{ fontSize: 'clamp(2.65rem, 9.2vw, 9.5rem)' }}
                >
                  <span className="block overflow-hidden py-[0.04em] -my-[0.04em]">
                    <span data-footer-cta-line className="block will-change-transform">
                      HAVE AN IDEA?
                    </span>
                  </span>
                  <span className="block overflow-hidden py-[0.04em] -my-[0.04em] mt-2 sm:mt-3">
                    <span data-footer-cta-line className="block will-change-transform">
                      LET&apos;S BUILD IT<span className="text-[var(--accent)]">.</span>
                    </span>
                  </span>
                </h2>
              </div>

              <div className="lg:col-span-3 flex flex-col items-start lg:items-end gap-5">
                <p className="text-sm sm:text-base text-[var(--text)] leading-relaxed max-w-xs lg:text-right">
                  Tell us about your product, enterprise platform, or security objectives.
                </p>
                <MagneticButton
                  to="/start-project"
                  variant="accent"
                  cursor="contact"
                  icon="up-right"
                  className="w-full sm:w-auto"
                >
                  Start a project
                </MagneticButton>
                <InteractiveLink to="/contact" icon="up-right" cursor="contact">
                  General contact
                </InteractiveLink>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Refined Studio Footer Navigation & Metadata */}
      <div className="erer-container pt-14 sm:pt-20 pb-[max(2.25rem,env(safe-area-inset-bottom))]">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-8 pb-12 sm:pb-16 border-b border-[var(--border)]">
          {/* Brand intro column */}
          <div className="md:col-span-12 lg:col-span-4 lg:pr-8">
            <Link to="/" aria-label="ErerTech Home" data-cursor="link" className="inline-block">
              <BrandLogo variant="horizontal" symbolClassName="h-7 w-auto" />
            </Link>
            <p className="text-sm sm:text-[15px] text-[var(--text)] leading-relaxed mt-6 max-w-sm">
              {COMPANY_CONFIG.intro}
            </p>
            <p className="type-tech text-[var(--accent-text)] mt-6">
              {COMPANY_CONFIG.brandStatement}
            </p>
          </div>

          {/* Studio Links */}
          <div className="md:col-span-3 lg:col-span-2">
            <h3 className="type-tech text-[var(--muted)] mb-5">STUDIO</h3>
            <ul className="space-y-3">
              {FOOTER_COLUMNS.studio.map((item) => {
                const active = isRouteActive(pathname, item.to);
                return (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      data-cursor="link"
                      aria-current={active ? 'page' : undefined}
                      className={`editorial-link text-sm transition-colors duration-200 ${
                        active
                          ? 'text-[var(--accent-text)] font-medium'
                          : 'text-[var(--foreground)] hover:text-[var(--accent-text)]'
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Services Links */}
          <div className="md:col-span-4 lg:col-span-3">
            <h3 className="type-tech text-[var(--muted)] mb-5">SERVICES</h3>
            <ul className="space-y-3">
              {FOOTER_COLUMNS.services.map((item) => {
                const active = isRouteActive(pathname, item.to);
                return (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      data-cursor="service"
                      aria-current={active ? 'page' : undefined}
                      className={`editorial-link text-sm transition-colors duration-200 ${
                        active
                          ? 'text-[var(--accent-text)] font-medium'
                          : 'text-[var(--foreground)] hover:text-[var(--accent-text)]'
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Explore & Location */}
          <div className="md:col-span-5 lg:col-span-3 flex flex-col justify-between gap-10">
            <div>
              <h3 className="type-tech text-[var(--muted)] mb-5">EXPLORE</h3>
              <ul className="space-y-3">
                {FOOTER_COLUMNS.explore.map((item) => {
                  const active = isRouteActive(pathname, item.to);
                  return (
                    <li key={item.to}>
                      <Link
                        to={item.to}
                        data-cursor="link"
                        aria-current={active ? 'page' : undefined}
                        className={`editorial-link text-sm transition-colors duration-200 ${
                          active
                            ? 'text-[var(--accent-text)] font-medium'
                            : 'text-[var(--foreground)] hover:text-[var(--accent-text)]'
                        }`}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="pt-6 border-t border-[var(--border)]">
              <h3 className="type-tech text-[var(--muted)]">LOCATION</h3>
              <p className="text-sm font-medium text-[var(--foreground)] mt-2">
                {COMPANY_CONFIG.city}, {COMPANY_CONFIG.country}
              </p>
              <div className="mt-2 flex items-center gap-3 font-mono-tech text-xs text-[var(--muted)]">
                <span>LOCAL TIME</span>
                <span aria-hidden="true">/</span>
                <span className="text-[var(--foreground)]" data-testid="addis-local-time">
                  {addisTime} EAT
                </span>
              </div>

              {workingHours && (
                <div className="mt-2 font-mono-tech text-xs text-[var(--muted)]">
                  {workingHours}
                </div>
              )}

              {contactChannels.length > 0 && (
                <div className="mt-3 space-y-1.5">
                  {contactChannels
                    .filter((ch) => ch.key !== 'workingHours')
                    .slice(0, 3)
                    .map((ch) => (
                      <div key={ch.key}>
                        {ch.href ? (
                          <a
                            href={ch.href}
                            target={ch.external ? '_blank' : undefined}
                            rel={ch.external ? 'noopener noreferrer' : undefined}
                            className="editorial-link text-xs text-[var(--foreground)] hover:text-[var(--accent-text)] transition-colors duration-200"
                          >
                            {ch.value}
                          </a>
                        ) : (
                          <span className="text-xs text-[var(--foreground)]">{ch.value}</span>
                        )}
                      </div>
                    ))}
                </div>
              )}

              {activeSocials.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-4">
                  {activeSocials.map((social) => (
                    <a
                      key={social.key}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-cursor="link"
                      className="group editorial-link text-xs text-[var(--foreground)] hover:text-[var(--accent-text)] transition-colors duration-200"
                    >
                      <span>{social.label}</span>
                      <DirectionalArrow direction="up-right" className="w-3.5 h-3.5" />
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Utility row: Discreet theme switcher (System/Light/Dark), legal links, back to top */}
        <div className="py-5 sm:py-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-6 border-b border-[var(--border)]">
          <div
            className="flex flex-wrap items-center gap-x-4 gap-y-1"
            role="group"
            aria-label="Color theme preference"
          >
            <span className="type-tech text-[var(--muted)]">THEME</span>
            <div className="inline-flex items-center gap-1 sm:gap-3">
              {THEME_OPTIONS.map((opt) => {
                const active = preference === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setPreference(opt.value)}
                    data-cursor="link"
                    className="min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-0 inline-flex items-center justify-center px-2 sm:px-1 text-xs font-medium transition-colors duration-200 whitespace-nowrap cursor-pointer"
                  >
                    <span
                      className={`pb-0.5 border-b ${
                        active
                          ? 'text-[var(--foreground)] border-[var(--accent)]'
                          : 'text-[var(--muted)] border-transparent hover:text-[var(--foreground)]'
                      }`}
                    >
                      {opt.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-xs text-[var(--muted)]">
            <span className="py-2 sm:py-0">
              &copy; {copyrightYearRange} {COMPANY_CONFIG.name}. All rights reserved.
              {businessRegistration ? ` · ${businessRegistration}` : ''}
            </span>
            <Link
              to="/privacy"
              data-cursor="link"
              aria-current={isRouteActive(pathname, '/privacy') ? 'page' : undefined}
              className={`editorial-link min-h-[44px] sm:min-h-0 transition-colors duration-200 ${
                isRouteActive(pathname, '/privacy')
                  ? 'text-[var(--accent-text)] font-medium'
                  : 'hover:text-[var(--foreground)]'
              }`}
            >
              Privacy Policy
            </Link>
            <Link
              to="/terms"
              data-cursor="link"
              aria-current={isRouteActive(pathname, '/terms') ? 'page' : undefined}
              className={`editorial-link min-h-[44px] sm:min-h-0 transition-colors duration-200 ${
                isRouteActive(pathname, '/terms')
                  ? 'text-[var(--accent-text)] font-medium'
                  : 'hover:text-[var(--foreground)]'
              }`}
            >
              Terms of Use
            </Link>
            <button
              type="button"
              onClick={scrollToTop}
              data-cursor="link"
              className="group min-h-[44px] sm:min-h-[36px] inline-flex items-center gap-1.5 text-[var(--foreground)] hover:text-[var(--accent-text)] transition-colors duration-200 font-medium cursor-pointer"
            >
              <span>Back to top</span>
              <DirectionalArrow direction="up" className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Monumental ERERTECH Editorial Wordmark with masked character rise reveal */}
        <div
          ref={wordmarkRef}
          data-testid="footer-wordmark"
          className="pt-8 sm:pt-12 pb-2 overflow-hidden select-none"
          aria-hidden="true"
        >
          <div
            className="font-display uppercase tracking-[-0.04em] leading-[0.84] text-[var(--foreground)] w-full text-center whitespace-nowrap overflow-hidden"
            style={{ fontSize: 'clamp(2.45rem, 15.6vw, 20rem)' }}
          >
            <span className="font-bold">
              {WORDMARK_BOLD.map((char, idx) => (
                <span
                  key={`b-${idx}`}
                  data-wordmark-char
                  className="inline-block will-change-transform"
                >
                  {char}
                </span>
              ))}
            </span>
            <span className="font-light">
              {WORDMARK_LIGHT.map((char, idx) => (
                <span
                  key={`l-${idx}`}
                  data-wordmark-char
                  className="inline-block will-change-transform"
                >
                  {char}
                </span>
              ))}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}

export const Footer = ImmersiveFooter;
