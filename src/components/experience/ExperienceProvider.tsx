import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  type IntroPhase,
  PRELOADER_STORAGE_KEY,
  shouldShowPreloader,
} from '../../lib/experience';
import { usePrefersReducedMotion } from '../../hooks/useUtilities';

interface ExperienceContextValue {
  introPhase: IntroPhase;
  isIntroActive: boolean;
  isHeroReady: boolean;
  menuOpen: boolean;
  openMenu: () => void;
  closeMenu: () => void;
  toggleMenu: () => void;
  beginIntroExit: () => void;
  completeIntro: () => void;
  skipIntro: () => void;
}

const ExperienceContext = createContext<ExperienceContextValue | null>(null);

function readSessionSeen(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    return window.sessionStorage.getItem(PRELOADER_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function writeSessionSeen(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(PRELOADER_STORAGE_KEY, '1');
  } catch {
    // Ignore restricted storage contexts
  }
}

function getInitialIntroPhase(): IntroPhase {
  if (typeof window === 'undefined') return 'ready';
  const prefersReducedMotion =
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const shouldShow = shouldShowPreloader({
    prefersReducedMotion,
    sessionSeen: readSessionSeen(),
    search: window.location.search,
  });
  return shouldShow ? 'loading' : 'ready';
}

export function ExperienceProvider({ children }: { children: React.ReactNode }) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [introPhase, setIntroPhase] = useState<IntroPhase>(getInitialIntroPhase);
  const [menuOpen, setMenuOpen] = useState(false);

  const beginIntroExit = useCallback(() => {
    setIntroPhase((prev) => (prev === 'loading' ? 'exiting' : prev));
  }, []);

  const completeIntro = useCallback(() => {
    writeSessionSeen();
    setIntroPhase('ready');
  }, []);

  const skipIntro = useCallback(() => {
    writeSessionSeen();
    setIntroPhase('ready');
  }, []);

  const openMenu = useCallback(() => {
    setMenuOpen(true);
  }, []);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
  }, []);

  const toggleMenu = useCallback(() => {
    setMenuOpen((prev) => !prev);
  }, []);

  // Immediately bypass intro if user enables reduced motion mid-load
  useEffect(() => {
    if (prefersReducedMotion && introPhase !== 'ready') {
      writeSessionSeen();
      setIntroPhase('ready');
    }
  }, [prefersReducedMotion, introPhase]);

  // Centralized scroll lock coordination (never leaks locked scroll on unmount)
  const shouldLockScroll = introPhase !== 'ready' || menuOpen;
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (!shouldLockScroll) {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
      return;
    }

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [shouldLockScroll]);

  const value = useMemo<ExperienceContextValue>(
    () => ({
      introPhase,
      isIntroActive: introPhase !== 'ready',
      isHeroReady: introPhase === 'exiting' || introPhase === 'ready',
      menuOpen,
      openMenu,
      closeMenu,
      toggleMenu,
      beginIntroExit,
      completeIntro,
      skipIntro,
    }),
    [
      introPhase,
      menuOpen,
      openMenu,
      closeMenu,
      toggleMenu,
      beginIntroExit,
      completeIntro,
      skipIntro,
    ],
  );

  return (
    <ExperienceContext.Provider value={value}>
      {children}
    </ExperienceContext.Provider>
  );
}

export function useExperience(): ExperienceContextValue {
  const ctx = useContext(ExperienceContext);
  if (!ctx) {
    throw new Error('useExperience must be used inside ExperienceProvider');
  }
  return ctx;
}
