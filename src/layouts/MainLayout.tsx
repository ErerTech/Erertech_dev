import React, { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { PageTransition } from '../components/animations/PageTransition';
import { CustomCursor } from '../components/experience/CustomCursor';
import { Preloader } from '../components/experience/Preloader';
import { SmoothScroll } from '../components/experience/SmoothScroll';
import { ImmersiveFooter } from '../components/layout/Footer';
import { FullscreenMenu } from '../components/navigation/FullscreenMenu';
import { Header } from '../components/navigation/Header';
import { usePrefersReducedMotion } from '../hooks/useUtilities';
import { ensureGsapRegistered, gsap } from '../lib/gsap';
import { MOTION_DURATION, MOTION_EASE } from '../lib/motion';

export function MainLayout({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  const prefersReducedMotion = usePrefersReducedMotion();
  const mainRef = useRef<HTMLElement | null>(null);
  const isFirstRenderRef = useRef(true);

  useEffect(() => {
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      return;
    }

    const mainEl = mainRef.current;
    if (prefersReducedMotion || !mainEl) return;

    ensureGsapRegistered();
    const tween = gsap.fromTo(
      mainEl,
      { opacity: 0.72, y: 12 },
      {
        opacity: 1,
        y: 0,
        duration: MOTION_DURATION.page,
        ease: MOTION_EASE.primary,
        clearProps: 'transform,opacity',
      },
    );

    return () => {
      tween.kill();
      gsap.set(mainEl, { clearProps: 'transform,opacity' });
    };
  }, [pathname, prefersReducedMotion]);

  return (
    <div className="min-h-[100svh] flex flex-col bg-[var(--background)] text-[var(--foreground)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[110] focus:px-4 focus:py-2.5 focus:bg-[var(--accent)] focus:text-[#101010] focus:text-sm focus:font-medium"
      >
        Skip to main content
      </a>

      {/* Global Experience Layers */}
      <Preloader />
      <SmoothScroll />
      <CustomCursor />
      <PageTransition />

      {/* Minimal Header + Immersive Fullscreen Navigation */}
      <Header />
      <FullscreenMenu />

      <main
        id="main-content"
        ref={mainRef}
        tabIndex={-1}
        className="flex-1 pt-[calc(72px+env(safe-area-inset-top))] sm:pt-[calc(80px+env(safe-area-inset-top))] focus:outline-none"
      >
        {children}
      </main>

      <ImmersiveFooter />
    </div>
  );
}
