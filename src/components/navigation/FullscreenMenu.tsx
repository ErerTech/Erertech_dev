import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import {
  COMPANY_CONFIG,
  getActiveSocialLinks,
  getConfiguredContactChannels,
} from '../../config/company';
import { SERVICES } from '../../data/services';
import { useAddisAbabaTime, usePrefersReducedMotion } from '../../hooks/useUtilities';
import { ensureGsapRegistered, gsap } from '../../lib/gsap';
import { buildMountainCrestGeometry, MOTION_DURATION, MOTION_EASE, MOTION_STAGGER } from '../../lib/motion';
import { LOGO_LANDMARKS_2D, logoToSvg } from '../../lib/digitalPeaksGeometry';
import { isRouteActive } from '../../lib/routing';
import { useExperience } from '../experience/ExperienceProvider';
import { DirectionalArrow } from '../ui/EditorialPrimitives';

interface FullscreenMenuItem {
  index: string;
  label: string;
  to: string;
  subtitle: string;
  previewKey:
    | 'home'
    | 'studio'
    | 'services'
    | 'work'
    | 'industries'
    | 'insights'
    | 'careers'
    | 'contact';
  hasServicesSubmenu?: boolean;
}

const MENU_ITEMS: readonly FullscreenMenuItem[] = [
  {
    index: '01',
    label: 'Home',
    to: '/',
    subtitle: 'Digital engineering studio — Addis Ababa',
    previewKey: 'home',
  },
  {
    index: '02',
    label: 'Studio',
    to: '/studio',
    subtitle: 'Culture, craft, and engineering standards',
    previewKey: 'studio',
  },
  {
    index: '03',
    label: 'Services',
    to: '/services',
    subtitle: 'Six core engineering & security disciplines',
    previewKey: 'services',
    hasServicesSubmenu: true,
  },
  {
    index: '04',
    label: 'Work',
    to: '/work',
    subtitle: 'Architectural concept studies & system prototypes',
    previewKey: 'work',
  },
  {
    index: '05',
    label: 'Industries',
    to: '/industries',
    subtitle: 'Sectors & operational domains we engineer for',
    previewKey: 'industries',
  },
  {
    index: '06',
    label: 'Insights',
    to: '/insights',
    subtitle: 'Technical essays & architecture notes',
    previewKey: 'insights',
  },
  {
    index: '07',
    label: 'Careers',
    to: '/careers',
    subtitle: 'Join engineers & designers in Addis Ababa',
    previewKey: 'careers',
  },
  {
    index: '08',
    label: 'Contact',
    to: '/contact',
    subtitle: 'Start a conversation or scope a new system',
    previewKey: 'contact',
  },
];

/**
 * Original architectural geometric SVG preview that morphs cleanly per hovered menu item.
 */
function MenuGeometricPreview({ activeKey }: { activeKey: FullscreenMenuItem['previewKey'] }) {
  const peakPath = useMemo(() => {
    const m = (pt: { readonly x: number; readonly y: number }) =>
      logoToSvg(pt, 360, 260, 32, 24);
    const p1L = m(LOGO_LANDMARKS_2D.p1LeftBase);
    const p1A = m(LOGO_LANDMARKS_2D.p1Apex);
    const p1I = m(LOGO_LANDMARKS_2D.p1InnerApex);
    const p1R = m(LOGO_LANDMARKS_2D.p1RightBase);
    const s = m(LOGO_LANDMARKS_2D.saddle);
    const p2A = m(LOGO_LANDMARKS_2D.p2Apex);
    const p2I = m(LOGO_LANDMARKS_2D.p2InnerApex);
    const p2R = m(LOGO_LANDMARKS_2D.p2RightBase);
    return {
      outline: `M ${p1L.x} ${p1L.y} L ${p1A.x} ${p1A.y} L ${p1R.x} ${p1R.y} L ${p1I.x} ${p1I.y} Z M ${s.x} ${s.y} L ${p2A.x} ${p2A.y} L ${p2R.x} ${p2R.y} L ${p2I.x} ${p2I.y} Z`,
      ridge: `M ${p1L.x} ${p1L.y} L ${p1A.x} ${p1A.y} L ${s.x} ${s.y} L ${p2A.x} ${p2A.y} L ${p2R.x} ${p2R.y}`,
      p1A,
      p2A,
    };
  }, []);

  return (
    <svg
      viewBox="0 0 360 260"
      fill="none"
      aria-hidden="true"
      className="w-full h-full max-w-[360px]"
    >
      {/* Architectural coordinate frame */}
      <line x1="16" y1="244" x2="344" y2="244" stroke="currentColor" strokeOpacity="0.14" />
      <line x1="16" y1="16" x2="16" y2="244" stroke="currentColor" strokeOpacity="0.14" />

      {activeKey === 'home' && (
        <g>
          <path d={peakPath.outline} stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.4" />
          <path d={peakPath.ridge} stroke="var(--accent)" strokeWidth="2.2" />
          <circle cx={peakPath.p1A.x} cy={peakPath.p1A.y} r="3.5" fill="var(--accent)" />
          <circle cx={peakPath.p2A.x} cy={peakPath.p2A.y} r="3.5" fill="var(--accent)" />
        </g>
      )}

      {activeKey === 'studio' && (
        <g>
          <rect x="44" y="42" width="272" height="176" stroke="currentColor" strokeOpacity="0.22" />
          <line x1="180" y1="24" x2="180" y2="236" stroke="currentColor" strokeOpacity="0.2" strokeDasharray="3 5" />
          <line x1="28" y1="130" x2="332" y2="130" stroke="currentColor" strokeOpacity="0.2" strokeDasharray="3 5" />
          <circle cx="180" cy="130" r="62" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.4" />
          <circle cx="180" cy="130" r="24" stroke="var(--accent)" strokeWidth="2" />
          <circle cx="180" cy="130" r="3.5" fill="var(--accent)" />
        </g>
      )}

      {activeKey === 'services' && (
        <g>
          {[0, 1, 2].map((col) =>
            [0, 1].map((row) => {
              const x = 56 + col * 92;
              const y = 58 + row * 82;
              const accent = col === 1 && row === 0;
              return (
                <g key={`${col}-${row}`}>
                  <rect
                    x={x}
                    y={y}
                    width="68"
                    height="56"
                    stroke={accent ? 'var(--accent)' : 'currentColor'}
                    strokeOpacity={accent ? 1 : 0.35}
                    strokeWidth={accent ? 2 : 1.2}
                  />
                  <line
                    x1={x}
                    y1={y + 56}
                    x2={x + 68}
                    y2={y}
                    stroke={accent ? 'var(--accent)' : 'currentColor'}
                    strokeOpacity={accent ? 0.8 : 0.16}
                  />
                </g>
              );
            }),
          )}
        </g>
      )}

      {activeKey === 'work' && (
        <g>
          <rect x="42" y="38" width="210" height="132" stroke="currentColor" strokeOpacity="0.25" />
          <rect x="76" y="64" width="210" height="132" stroke="currentColor" strokeOpacity="0.48" strokeWidth="1.3" />
          <rect x="110" y="90" width="210" height="132" stroke="var(--accent)" strokeWidth="2" />
          <line x1="110" y1="120" x2="320" y2="120" stroke="var(--accent)" strokeOpacity="0.45" />
          <circle cx="128" cy="105" r="3" fill="var(--accent)" />
        </g>
      )}

      {activeKey === 'industries' && (
        <g>
          <polygon
            points="180,34 294,100 294,190 180,226 66,190 66,100"
            stroke="currentColor"
            strokeOpacity="0.32"
            strokeWidth="1.3"
          />
          <line x1="180" y1="34" x2="180" y2="226" stroke="currentColor" strokeOpacity="0.2" />
          <line x1="66" y1="100" x2="294" y2="190" stroke="currentColor" strokeOpacity="0.2" />
          <line x1="294" y1="100" x2="66" y2="190" stroke="var(--accent)" strokeWidth="1.8" />
          {[
            [180, 34],
            [294, 100],
            [294, 190],
            [180, 226],
            [66, 190],
            [66, 100],
          ].map(([cx, cy], i) => (
            <circle
              key={i}
              cx={cx}
              cy={cy}
              r="3.5"
              fill={i === 1 || i === 4 ? 'var(--accent)' : 'currentColor'}
            />
          ))}
        </g>
      )}

      {activeKey === 'insights' && (
        <g>
          {[56, 88, 120, 152, 184, 212].map((y, idx) => (
            <line
              key={y}
              x1="44"
              y1={y}
              x2={idx === 1 ? 290 : idx === 3 ? 240 : 316}
              y2={y}
              stroke={idx === 1 ? 'var(--accent)' : 'currentColor'}
              strokeOpacity={idx === 1 ? 1 : 0.28}
              strokeWidth={idx === 1 ? 2.4 : 1.2}
            />
          ))}
          <rect x="44" y="34" width="64" height="10" fill="var(--accent)" />
        </g>
      )}

      {activeKey === 'careers' && (
        <g>
          <polyline
            points="44,210 116,162 168,184 246,84 316,44"
            stroke="var(--accent)"
            strokeWidth="2.2"
          />
          <polyline
            points="44,228 116,180 168,202 246,108 316,74"
            stroke="currentColor"
            strokeOpacity="0.28"
            strokeWidth="1.2"
          />
          <circle cx="246" cy="84" r="4" fill="var(--accent)" />
          <circle cx="316" cy="44" r="4" fill="var(--accent)" />
        </g>
      )}

      {activeKey === 'contact' && (
        <g>
          <circle cx="110" cy="130" r="64" stroke="currentColor" strokeOpacity="0.32" strokeWidth="1.2" />
          <circle cx="250" cy="130" r="64" stroke="currentColor" strokeOpacity="0.32" strokeWidth="1.2" />
          <line x1="110" y1="130" x2="250" y2="130" stroke="var(--accent)" strokeWidth="2.2" />
          <circle cx="110" cy="130" r="5" fill="var(--accent)" />
          <circle cx="250" cy="130" r="5" fill="var(--accent)" />
        </g>
      )}
    </svg>
  );
}

/**
 * Immersive fullscreen editorial navigation menu.
 *
 * - Orange geometric mountain curtain sweeps first, followed by theme-aware menu canvas.
 * - Oversized masked staggered editorial links (01 Home – 08 Contact) with expandable
 *   Services submenu exposing all 6 dedicated service routes plus Technologies.
 * - Desktop side panel displays large live index number, morphing geometric SVG artwork,
 *   Addis Ababa live clock, and conditionally configured contact & social links.
 * - Full focus trapping, Escape key close, route-change auto-close, reduced-motion safe.
 */
export function FullscreenMenu() {
  const location = useLocation();
  const addisTime = useAddisAbabaTime();
  const prefersReducedMotion = usePrefersReducedMotion();
  const { menuOpen, closeMenu } = useExperience();

  const [mounted, setMounted] = useState(false);
  const [servicesExpanded, setServicesExpanded] = useState(false);
  const [activeItem, setActiveItem] = useState<FullscreenMenuItem>(MENU_ITEMS[0]);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const accentLayerRef = useRef<HTMLDivElement | null>(null);
  const panelLayerRef = useRef<HTMLDivElement | null>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  const crest = useMemo(() => buildMountainCrestGeometry(1000, 180), []);
  const contactChannels = useMemo(() => getConfiguredContactChannels(), []);
  const socialLinks = useMemo(() => getActiveSocialLinks(), []);

  // Mount when opening
  useEffect(() => {
    if (menuOpen) {
      setMounted(true);
      const currentMatch =
        MENU_ITEMS.find((item) => isRouteActive(location.pathname, item.to)) ?? MENU_ITEMS[0];
      setActiveItem(currentMatch);
      if (location.pathname.startsWith('/services')) {
        setServicesExpanded(true);
      }
    }
  }, [menuOpen, location.pathname]);

  // Close menu automatically when navigating to a new route
  const prevPathRef = useRef(location.pathname);
  useEffect(() => {
    if (prevPathRef.current !== location.pathname) {
      prevPathRef.current = location.pathname;
      if (menuOpen) {
        closeMenu();
      }
    }
  }, [location.pathname, menuOpen, closeMenu]);

  // GSAP coordinated enter / exit choreography
  useEffect(() => {
    if (!mounted) return;
    const root = rootRef.current;
    const accent = accentLayerRef.current;
    const panel = panelLayerRef.current;

    if (!root || !accent || !panel) {
      if (!menuOpen) setMounted(false);
      return;
    }

    ensureGsapRegistered();
    tlRef.current?.kill();

    if (prefersReducedMotion) {
      if (!menuOpen) {
        setMounted(false);
      }
      return;
    }

    const linkLines = root.querySelectorAll<HTMLElement>('[data-menu-line]');
    const secondary = root.querySelectorAll<HTMLElement>('[data-menu-secondary]');

    if (menuOpen) {
      const tl = gsap.timeline();
      tlRef.current = tl;

      tl.fromTo(
        accent,
        { yPercent: -115 },
        { yPercent: 0, duration: 0.44, ease: MOTION_EASE.expo },
        0,
      )
        .fromTo(
          panel,
          { yPercent: -102 },
          { yPercent: 0, duration: MOTION_DURATION.menu, ease: MOTION_EASE.expo },
          0.08,
        )
        .fromTo(
          linkLines,
          { yPercent: 108, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.52,
            stagger: MOTION_STAGGER.menu,
            ease: MOTION_EASE.expo,
            clearProps: 'transform,opacity',
          },
          0.22,
        )
        .fromTo(
          secondary,
          { y: 18, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.44,
            stagger: 0.06,
            ease: MOTION_EASE.primary,
            clearProps: 'transform,opacity',
          },
          0.32,
        );
    } else {
      const tl = gsap.timeline({
        onComplete: () => {
          setMounted(false);
          setServicesExpanded(false);
        },
      });
      tlRef.current = tl;

      tl.to(
        [linkLines, secondary],
        {
          opacity: 0,
          y: -12,
          duration: 0.18,
          ease: MOTION_EASE.exit,
        },
        0,
      )
        .to(
          panel,
          {
            yPercent: -104,
            duration: 0.4,
            ease: MOTION_EASE.inOut,
          },
          0.06,
        )
        .to(
          accent,
          {
            yPercent: -118,
            duration: 0.42,
            ease: MOTION_EASE.inOut,
          },
          0.11,
        );
    }

    return () => {
      tlRef.current?.kill();
    };
  }, [menuOpen, mounted, prefersReducedMotion]);

  // Keyboard Escape + focus trap while open
  useEffect(() => {
    if (!menuOpen || !mounted) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeMenu();
        return;
      }

      if (event.key === 'Tab' && rootRef.current) {
        const headerToggle = document.querySelector<HTMLElement>('[data-testid="menu-toggle"]');
        const inside = Array.from(
          rootRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        );
        const focusables = headerToggle ? [headerToggle, ...inside] : inside;
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen, mounted, closeMenu]);

  if (!mounted) {
    return null;
  }

  return (
    <div
      ref={rootRef}
      id="erer-fullscreen-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Site navigation"
      data-testid="fullscreen-menu"
      className="fixed inset-0 z-[70] h-[100dvh] overflow-hidden"
    >
      {/* Layer 1: Orange twin-peak geometric reveal curtain */}
      <div
        ref={accentLayerRef}
        aria-hidden="true"
        className="absolute inset-0 bg-[var(--accent)] will-change-transform"
      >
        <svg
          viewBox="0 0 1000 180"
          preserveAspectRatio="none"
          className="absolute bottom-0 inset-x-0 w-full h-24 opacity-25"
        >
          <polygon points={crest.silhouettePolygon} fill="#101010" />
        </svg>
      </div>

      {/* Layer 2: Theme-aware full-screen navigation canvas */}
      <div
        ref={panelLayerRef}
        className="relative h-full w-full bg-[var(--background)] text-[var(--foreground)] overflow-y-auto overscroll-contain will-change-transform"
      >
        <div className="erer-container min-h-full pt-24 sm:pt-28 pb-[max(2.5rem,env(safe-area-inset-bottom))] flex flex-col justify-between gap-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left column: Oversized staggered editorial links */}
            <nav aria-label="Primary studio menu" className="lg:col-span-7">
              <div data-menu-secondary className="type-tech text-[var(--muted)] mb-5">
                NAVIGATION / 08 DESTINATIONS
              </div>

              <ul className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
                {MENU_ITEMS.map((item) => {
                  const active = isRouteActive(location.pathname, item.to);
                  return (
                    <li
                      key={item.to}
                      onMouseEnter={() => setActiveItem(item)}
                      onFocus={() => setActiveItem(item)}
                    >
                      <div className="flex items-center justify-between gap-4 py-2.5 sm:py-3">
                        <Link
                          to={item.to}
                          onClick={closeMenu}
                          aria-current={active ? 'page' : undefined}
                          data-cursor="link"
                          className="group flex-1 flex items-baseline gap-4 sm:gap-6 overflow-hidden py-1"
                        >
                          <span
                            data-menu-line
                            className={`font-mono-tech text-xs sm:text-sm shrink-0 transition-colors duration-200 ${
                              active
                                ? 'text-[var(--accent)]'
                                : 'text-[var(--muted)] group-hover:text-[var(--accent)]'
                            }`}
                          >
                            {item.index}
                          </span>

                          <span
                            data-menu-line
                            className={`font-display text-[clamp(1.75rem,4.6vw,4rem)] leading-[0.98] tracking-[-0.036em] font-medium transition-all duration-300 group-hover:translate-x-2 ${
                              active
                                ? 'text-[var(--accent)]'
                                : 'text-[var(--foreground)] group-hover:text-[var(--accent)]'
                            }`}
                          >
                            {item.label}
                          </span>
                        </Link>

                        {item.hasServicesSubmenu ? (
                          <button
                            type="button"
                            onClick={() => setServicesExpanded((prev) => !prev)}
                            aria-expanded={servicesExpanded}
                            aria-controls="fullscreen-services-submenu"
                            aria-label={
                              servicesExpanded
                                ? 'Collapse services submenu'
                                : 'Expand services submenu'
                            }
                            data-cursor="link"
                            className="inline-flex items-center gap-1.5 min-h-[44px] px-3 type-tech text-[var(--muted)] hover:text-[var(--accent-text)] transition-colors cursor-pointer"
                          >
                            <span className="hidden sm:inline">06 Disciplines</span>
                            <ChevronDown
                              className={`w-4 h-4 transition-transform duration-300 ${
                                servicesExpanded ? 'rotate-180 text-[var(--accent)]' : ''
                              }`}
                              aria-hidden="true"
                            />
                          </button>
                        ) : (
                          <Link
                            to={item.to}
                            onClick={closeMenu}
                            tabIndex={-1}
                            aria-hidden="true"
                            className="text-[var(--muted)] hover:text-[var(--accent)] transition-colors p-2"
                          >
                            <DirectionalArrow direction="up-right" className="w-5 h-5" />
                          </Link>
                        )}
                      </div>

                      {/* Expandable Services Submenu with all 6 dedicated service routes */}
                      {item.hasServicesSubmenu && servicesExpanded && (
                        <div
                          id="fullscreen-services-submenu"
                          className="pb-5 pt-2 pl-8 sm:pl-12 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2 border-t border-[var(--border)]/60"
                        >
                          {SERVICES.map((service) => {
                            const serviceActive = isRouteActive(location.pathname, service.route);
                            return (
                              <Link
                                key={service.slug}
                                to={service.route}
                                onClick={closeMenu}
                                data-cursor="service"
                                className={`group flex items-center justify-between gap-3 py-2 text-sm sm:text-[15px] transition-colors ${
                                  serviceActive
                                    ? 'text-[var(--accent-text)] font-medium'
                                    : 'text-[var(--text)] hover:text-[var(--accent-text)]'
                                }`}
                              >
                                <span className="flex items-baseline gap-2.5">
                                  <span className="font-mono-tech text-[11px] text-[var(--muted)]">
                                    {service.number}
                                  </span>
                                  <span>{service.name}</span>
                                </span>
                                <DirectionalArrow
                                  direction="up-right"
                                  className="w-3.5 h-3.5 text-[var(--muted)] group-hover:text-[var(--accent-text)]"
                                />
                              </Link>
                            );
                          })}
                          <Link
                            to="/technologies"
                            onClick={closeMenu}
                            data-cursor="link"
                            className="group flex items-center justify-between gap-3 py-2 text-sm sm:text-[15px] text-[var(--muted)] hover:text-[var(--accent-text)] transition-colors sm:col-span-2 border-t border-[var(--border)]/50 mt-1 pt-3"
                          >
                            <span>Technologies & Engineering Stack</span>
                            <DirectionalArrow direction="up-right" className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </nav>

            {/* Right column (desktop): Live oversized index + dynamic geometric SVG preview + studio metadata */}
            <aside className="lg:col-span-5 lg:sticky lg:top-28 flex flex-col justify-between gap-8 lg:pl-8 lg:border-l lg:border-[var(--border)]">
              <div data-menu-secondary className="hidden lg:block space-y-6">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="font-display text-7xl xl:text-8xl font-medium tracking-[-0.05em] text-[var(--accent)] leading-none tabular-nums">
                    {activeItem.index}
                  </span>
                  <span className="type-tech text-[var(--muted)] text-right max-w-[200px]">
                    {activeItem.subtitle}
                  </span>
                </div>

                <div className="aspect-[360/240] w-full flex items-center justify-center border border-[var(--border)] bg-[var(--surface)]/55 p-6">
                  <MenuGeometricPreview activeKey={activeItem.previewKey} />
                </div>
              </div>

              {/* Studio details + Direct Start Project action */}
              <div data-menu-secondary className="space-y-6">
                <Link
                  to="/start-project"
                  onClick={closeMenu}
                  data-cursor="contact"
                  className="group w-full min-h-[54px] inline-flex items-center justify-between px-6 py-4 bg-[var(--accent)] text-[#101010] hover:bg-[var(--accent-hover)] transition-colors duration-200"
                >
                  <span className="font-display text-lg font-medium tracking-[-0.02em]">
                    Start a project
                  </span>
                  <DirectionalArrow direction="up-right" className="w-5 h-5" />
                </Link>

                <div className="grid grid-cols-2 gap-6 pt-4 border-t border-[var(--border)]">
                  <div>
                    <div className="type-tech text-[var(--muted)]">Studio Base</div>
                    <div className="text-sm text-[var(--foreground)] mt-2">
                      {COMPANY_CONFIG.city}, {COMPANY_CONFIG.country}
                    </div>
                    <div className="font-mono-tech text-xs text-[var(--muted)] mt-1">
                      {COMPANY_CONFIG.coordinates}
                    </div>
                  </div>
                  <div>
                    <div className="type-tech text-[var(--muted)]">Local Time</div>
                    <div className="font-mono-tech text-sm text-[var(--foreground)] mt-2">
                      {addisTime}
                    </div>
                    <div className="font-mono-tech text-xs text-[var(--muted)] mt-1">
                      {COMPANY_CONFIG.utcOffsetLabel}
                    </div>
                  </div>
                </div>

                {/* Conditionally display configured direct contact channels */}
                {contactChannels.length > 0 && (
                  <div className="pt-4 border-t border-[var(--border)] space-y-2">
                    <div className="type-tech text-[var(--muted)]">Direct Contact</div>
                    <ul className="space-y-1.5 text-sm">
                      {contactChannels.slice(0, 3).map((ch) => (
                        <li key={ch.key} className="flex items-center justify-between gap-3">
                          <span className="text-[var(--muted)] text-xs">{ch.label}</span>
                          {ch.href ? (
                            <a
                              href={ch.href}
                              target={ch.external ? '_blank' : undefined}
                              rel={ch.external ? 'noopener noreferrer' : undefined}
                              className="text-[var(--foreground)] hover:text-[var(--accent-text)] transition-colors"
                            >
                              {ch.value}
                            </a>
                          ) : (
                            <span className="text-[var(--foreground)]">{ch.value}</span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Conditionally display active verified social links */}
                {socialLinks.length > 0 && (
                  <div className="pt-4 border-t border-[var(--border)] flex flex-wrap gap-x-5 gap-y-2">
                    {socialLinks.map((social) => (
                      <a
                        key={social.key}
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="editorial-link text-sm text-[var(--text)] hover:text-[var(--accent-text)] transition-colors"
                      >
                        {social.label}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}
