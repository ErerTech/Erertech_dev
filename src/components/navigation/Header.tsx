import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { COMPANY_CONFIG } from '../../config/company';
import { useAddisAbabaTime, usePrefersReducedMotion } from '../../hooks/useUtilities';
import { useMagnetic } from '../../hooks/useMagnetic';
import { ensureGsapRegistered, gsap } from '../../lib/gsap';
import { MOTION_EASE, MOTION_STAGGER } from '../../lib/motion';
import { isRouteActive } from '../../lib/routing';
import { useExperience } from '../experience/ExperienceProvider';
import { DirectionalArrow } from '../ui/EditorialPrimitives';
import { InteractiveLogo } from '../ui/MotionPrimitives';

/**
 * Minimal studio navigation header.
 *
 * - Left: Official ErerTech logo (auto-switches light/dark transparent PNGs).
 * - Center: Live Addis Ababa local time & technical coordinate strip (desktop).
 * - Right: Magnetic "Let's Talk" action + custom 2-line Menu/Close morph toggle.
 * - Coordinates entrance with the first-load Preloader reveal and remains pinned
 *   above FullscreenMenu so the close control never jumps position.
 */
export function Header() {
  const location = useLocation();
  const addisTime = useAddisAbabaTime();
  const prefersReducedMotion = usePrefersReducedMotion();
  const { isHeroReady, menuOpen, toggleMenu, closeMenu } = useExperience();
  const [scrolled, setScrolled] = useState(false);

  const headerRef = useRef<HTMLElement | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const hasRevealedRef = useRef(false);

  const ctaMagneticRef = useMagnetic<HTMLAnchorElement>({
    enabled: !menuOpen,
    maxPull: 6,
    strength: 0.2,
  });

  // Coordinate subtle header reveal once Frame 06 handoff triggers
  useEffect(() => {
    if (!isHeroReady || hasRevealedRef.current || !headerRef.current) return;
    hasRevealedRef.current = true;

    if (prefersReducedMotion) return;

    ensureGsapRegistered();
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-nav-reveal]',
        { y: -12, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.62,
          stagger: MOTION_STAGGER.nav,
          ease: MOTION_EASE.expo,
          delay: 0.16,
          clearProps: 'transform,opacity',
        },
      );
    }, headerRef);

    return () => ctx.revert();
  }, [isHeroReady, prefersReducedMotion]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Restore focus to menu button when menu closes via keyboard
  const prevMenuOpenRef = useRef(menuOpen);
  useEffect(() => {
    if (prevMenuOpenRef.current && !menuOpen) {
      // Only restore focus if user isn't navigating to a new page focus target
      const active = document.activeElement;
      if (active === document.body || active?.closest('#erer-fullscreen-menu')) {
        menuButtonRef.current?.focus();
      }
    }
    prevMenuOpenRef.current = menuOpen;
  }, [menuOpen]);

  const isContactActive = isRouteActive(location.pathname, '/contact');
  const isImmersiveHero = location.pathname === '/' && !scrolled && !menuOpen;

  return (
    <header
      ref={headerRef}
      className={`fixed top-0 inset-x-0 z-[75] pt-[env(safe-area-inset-top)] transition-colors duration-300 ${
        isImmersiveHero ? 'text-white' : ''
      } ${
        menuOpen
          ? 'bg-transparent border-b border-transparent'
          : scrolled
            ? 'bg-[var(--background)]/92 backdrop-blur-sm border-b border-[var(--border)]'
            : 'bg-transparent border-b border-transparent'
      } ${!isHeroReady ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
    >
      <div className="erer-container h-[72px] sm:h-20 flex items-center justify-between gap-4">
        {/* Left: Official ErerTech brand mark */}
        <div data-nav-reveal className="flex items-center shrink-0">
          <InteractiveLogo
            to="/"
            forceMode={isImmersiveHero ? 'dark' : undefined}
            onClick={() => {
              if (menuOpen) closeMenu();
            }}
            symbolClassName="h-6 sm:h-7 w-auto"
          />
        </div>

        {/* Center: Subtle live Addis Ababa location & local time strip */}
        <div
          data-nav-reveal
          aria-label={`Local studio time in ${COMPANY_CONFIG.city}: ${addisTime}`}
          className={`hidden lg:flex items-center gap-3 type-tech select-none ${
            isImmersiveHero ? '!text-white/70' : 'text-[var(--muted)]'
          }`}
        >
          <span>{COMPANY_CONFIG.city.toUpperCase()}</span>
          <span aria-hidden="true" className="text-[var(--accent)]">
            /
          </span>
          <span className={isImmersiveHero ? '!text-white/90' : 'text-[var(--foreground)]/85'}>
            {addisTime}
          </span>
        </div>

        {/* Right: Primary Contact CTA + Minimal Menu Toggle */}
        <div data-nav-reveal className="flex items-center gap-2.5 sm:gap-4 shrink-0">
          <Link
            ref={ctaMagneticRef}
            to="/contact"
            onClick={() => {
              if (menuOpen) closeMenu();
            }}
            aria-current={isContactActive ? 'page' : undefined}
            data-cursor="contact"
            className={`group hidden sm:inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 text-sm font-medium whitespace-nowrap transition-colors duration-200 will-change-transform ${
              isContactActive
                ? 'bg-[var(--foreground)] text-[var(--background)]'
                : 'bg-[var(--accent)] text-[#101010] hover:bg-[var(--accent-hover)]'
            }`}
          >
            <span>Let&apos;s Talk</span>
            <DirectionalArrow direction="up-right" className="w-4 h-4" />
          </Link>

          <button
            ref={menuButtonRef}
            type="button"
            onClick={toggleMenu}
            data-testid="menu-toggle"
            data-cursor="link"
            aria-expanded={menuOpen}
            aria-controls="erer-fullscreen-menu"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className={`group inline-flex items-center gap-3 min-h-[44px] pl-3.5 pr-3 sm:pl-4 sm:pr-3.5 border border-[var(--border)] bg-[var(--background)]/85 text-[var(--foreground)] hover:border-[var(--accent)] transition-colors duration-200 cursor-pointer ${
              isImmersiveHero ? '!border-white/30 !bg-black/20 !text-white' : ''
            }`}
          >
            <span className={`type-tech tracking-[0.16em] ${
              isImmersiveHero ? '!text-white' : 'text-[var(--foreground)]'
            }`}>
              {menuOpen ? 'Close' : 'Menu'}
            </span>

            {/* Custom architectural 2-line icon morphing smoothly into X */}
            <span
              aria-hidden="true"
              className="relative flex h-4 w-5 items-center justify-center"
            >
              <span
                className={`absolute left-0 h-[1.5px] w-5 bg-current transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  menuOpen
                    ? 'translate-y-0 rotate-45 bg-[var(--accent)]'
                    : '-translate-y-[4px] group-hover:translate-x-0.5'
                }`}
              />
              <span
                className={`absolute left-0 h-[1.5px] bg-current transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  menuOpen
                    ? 'w-5 translate-y-0 -rotate-45 bg-[var(--accent)]'
                    : 'w-3.5 translate-y-[4px] group-hover:w-5 group-hover:bg-[var(--accent)]'
                }`}
              />
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
