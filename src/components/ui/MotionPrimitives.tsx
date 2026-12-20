import React, { useEffect, useRef } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import { ensureGsapRegistered, gsap } from '../../lib/gsap';
import { MOTION_DURATION, MOTION_EASE, MOTION_STAGGER } from '../../lib/motion';
import { useMagnetic } from '../../hooks/useMagnetic';
import { usePrefersReducedMotion } from '../../hooks/useUtilities';
import { BrandLogo } from './BrandLogo';
import { DirectionalArrow } from './EditorialPrimitives';

/**
 * MaskedText — wraps inline/block typography inside an architectural vertical
 * overflow mask so text rises smoothly without jarring vertical layout shifts.
 */
interface MaskedTextProps {
  children: React.ReactNode;
  className?: string;
  innerClassName?: string;
  as?: 'span' | 'div';
}

export function MaskedText({
  children,
  className = '',
  innerClassName = '',
  as = 'span',
}: MaskedTextProps) {
  const Tag = as;
  return (
    <Tag className={`block overflow-hidden py-[0.04em] -my-[0.04em] ${className}`}>
      <span className={`block will-change-transform ${innerClassName}`}>{children}</span>
    </Tag>
  );
}

/**
 * AnimatedHeading — scroll-triggered masked line reveal for editorial section headings.
 */
interface AnimatedHeadingProps {
  lines: readonly React.ReactNode[];
  as?: 'h1' | 'h2' | 'h3';
  className?: string;
  lineClassName?: string;
  immediate?: boolean;
  delay?: number;
}

export function AnimatedHeading({
  lines,
  as = 'h2',
  className = '',
  lineClassName = '',
  immediate = false,
  delay = 0,
}: AnimatedHeadingProps) {
  const ref = useRef<HTMLHeadingElement | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion) return;

    ensureGsapRegistered();
    const ctx = gsap.context(() => {
      const targets = el.querySelectorAll<HTMLElement>('[data-reveal-line]');
      if (!targets.length) return;

      if (immediate) {
        gsap.fromTo(
          targets,
          { yPercent: 108, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: MOTION_DURATION.reveal,
            stagger: MOTION_STAGGER.text,
            delay,
            ease: MOTION_EASE.expo,
            clearProps: 'transform,opacity',
          },
        );
      } else {
        gsap.fromTo(
          targets,
          { yPercent: 105, opacity: 0.01 },
          {
            yPercent: 0,
            opacity: 1,
            duration: MOTION_DURATION.section,
            stagger: MOTION_STAGGER.text,
            delay,
            ease: MOTION_EASE.primary,
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: el,
              start: 'top 86%',
              once: true,
            },
          },
        );
      }
    }, ref);

    return () => ctx.revert();
  }, [prefersReducedMotion, immediate, delay]);

  const HeadingTag = as;
  return (
    <HeadingTag ref={ref} className={className}>
      {lines.map((line, index) => (
        <span
          key={index}
          className={`block overflow-hidden py-[0.04em] -my-[0.04em] ${lineClassName}`}
        >
          <span data-reveal-line className="block will-change-transform">
            {line}
          </span>
        </span>
      ))}
    </HeadingTag>
  );
}

/**
 * SplitTextReveal — splits a string into accessible word spans for crisp
 * staggered or scroll-scrubbed editorial reveals while keeping `aria-label` intact.
 */
interface SplitTextRevealProps {
  text: string;
  highlightWords?: readonly string[];
  className?: string;
  wordClassName?: string;
  highlightClassName?: string;
  as?: 'p' | 'div' | 'h2';
}

export function SplitTextReveal({
  text,
  highlightWords = [],
  className = '',
  wordClassName = '',
  highlightClassName = 'text-[var(--accent)]',
  as = 'p',
}: SplitTextRevealProps) {
  const Tag = as;
  const words = text.split(/\s+/);
  const highlightSet = new Set(highlightWords.map((w) => w.toLowerCase()));

  return (
    <Tag aria-label={text} className={className}>
      {words.map((word, idx) => {
        const clean = word.replace(/[.,!?;:]/g, '').toLowerCase();
        const isHighlighted = highlightSet.has(clean);
        return (
          <span
            key={`${word}-${idx}`}
            aria-hidden="true"
            data-split-word
            className={`inline-block mr-[0.26em] will-change-opacity ${
              isHighlighted ? highlightClassName : ''
            } ${wordClassName}`}
          >
            {word}
          </span>
        );
      })}
    </Tag>
  );
}

/**
 * MagneticButton — primary/secondary tactile interactive action with magnetic pull
 * on fine desktop pointers and custom cursor integration.
 */
interface MagneticButtonProps {
  to?: string;
  onClick?: () => void;
  type?: 'button' | 'submit';
  children: React.ReactNode;
  variant?: 'accent' | 'dark' | 'outline';
  cursor?: 'link' | 'contact' | 'service' | 'project';
  icon?: 'up-right' | 'down' | 'none';
  className?: string;
  disabled?: boolean;
  ariaLabel?: string;
}

export function MagneticButton({
  to,
  onClick,
  type = 'button',
  children,
  variant = 'accent',
  cursor = 'link',
  icon = 'up-right',
  className = '',
  disabled = false,
  ariaLabel,
}: MagneticButtonProps) {
  const anchorRef = useMagnetic<HTMLAnchorElement>({
    enabled: Boolean(to) && !disabled,
    maxPull: 8,
    strength: 0.24,
  });
  const buttonRef = useMagnetic<HTMLButtonElement>({
    enabled: !to && !disabled,
    maxPull: 8,
    strength: 0.24,
  });

  const variantClasses =
    variant === 'accent'
      ? 'bg-[var(--accent)] text-[#101010] hover:bg-[var(--accent-hover)]'
      : variant === 'dark'
        ? 'bg-[#101010] text-white hover:bg-[#1E1E1E]'
        : 'border border-[var(--foreground)]/30 text-[var(--foreground)] hover:border-[var(--accent)] hover:text-[var(--accent-text)]';

  const baseClasses = `group inline-flex items-center justify-center gap-3 min-h-[48px] px-6 sm:px-8 py-3.5 text-sm font-medium tracking-[-0.01em] transition-colors duration-200 will-change-transform ${variantClasses} ${className}`;

  const iconEl =
    icon === 'up-right' ? (
      <DirectionalArrow direction="up-right" className="w-4 h-4" />
    ) : icon === 'down' ? (
      <DirectionalArrow direction="down" className="w-4 h-4" />
    ) : null;

  if (to) {
    return (
      <Link
        ref={anchorRef}
        to={to}
        onClick={onClick}
        aria-label={ariaLabel}
        data-cursor={cursor}
        className={baseClasses}
      >
        <span>{children}</span>
        {iconEl}
      </Link>
    );
  }

  return (
    <button
      ref={buttonRef}
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      data-cursor={cursor}
      className={baseClasses}
    >
      <span>{children}</span>
      {iconEl}
    </button>
  );
}

/**
 * InteractiveLink — editorial text link with animated underline sweep,
 * paired directional arrow, and custom cursor cue.
 */
interface InteractiveLinkProps extends LinkProps {
  children: React.ReactNode;
  icon?: 'up-right' | 'down' | 'none';
  cursor?: 'link' | 'contact' | 'service' | 'project';
}

export function InteractiveLink({
  children,
  icon = 'up-right',
  cursor = 'link',
  className = '',
  ...rest
}: InteractiveLinkProps) {
  return (
    <Link
      {...rest}
      data-cursor={cursor}
      className={`group editorial-link min-h-[44px] sm:min-h-0 text-sm sm:text-[15px] font-medium tracking-[-0.01em] text-[var(--foreground)] hover:text-[var(--accent-text)] transition-colors duration-200 ${className}`}
    >
      <span>{children}</span>
      {icon !== 'none' && <DirectionalArrow direction={icon} className="w-4 h-4" />}
    </Link>
  );
}

/**
 * InteractiveLogo — wraps the official ErerTech transparent logo with subtle
 * desktop magnetic attraction while preserving exact aspect ratio and geometry.
 */
interface InteractiveLogoProps {
  to?: string;
  onClick?: () => void;
  forceMode?: 'light' | 'dark';
  symbolClassName?: string;
  className?: string;
}

export function InteractiveLogo({
  to = '/',
  onClick,
  forceMode,
  symbolClassName = 'h-6 sm:h-7 w-auto',
  className = '',
}: InteractiveLogoProps) {
  const magneticRef = useMagnetic<HTMLAnchorElement>({
    enabled: true,
    maxPull: 5,
    strength: 0.16,
  });

  return (
    <Link
      ref={magneticRef}
      to={to}
      onClick={onClick}
      aria-label="ErerTech Home"
      data-cursor="link"
      className={`inline-flex items-center min-h-[44px] focus-visible:outline-2 will-change-transform ${className}`}
    >
      <BrandLogo variant="horizontal" forceMode={forceMode} symbolClassName={symbolClassName} />
    </Link>
  );
}

/**
 * ScrollIndicator — bespoke architectural circular/typographic scroll trigger
 * for the cinematic hero section.
 */
interface ScrollIndicatorProps {
  onClick?: () => void;
  label?: string;
  className?: string;
}

export function ScrollIndicator({
  onClick,
  label = 'Scroll to explore',
  className = '',
}: ScrollIndicatorProps) {
  const magneticRef = useMagnetic<HTMLButtonElement>({
    enabled: true,
    maxPull: 6,
    strength: 0.2,
  });

  return (
    <button
      ref={magneticRef}
      type="button"
      onClick={onClick}
      aria-label={label}
      data-cursor="link"
      className={`group inline-flex items-center gap-3.5 min-h-[44px] text-left focus-visible:outline-2 will-change-transform ${className}`}
    >
      <span className="relative flex h-11 w-11 items-center justify-center rounded-full border border-[var(--foreground)]/25 group-hover:border-[var(--accent)] transition-colors duration-300">
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full border border-[var(--accent)]/0 group-hover:border-[var(--accent)]/40 group-hover:scale-110 transition-all duration-300"
        />
        <DirectionalArrow
          direction="down"
          className="w-4 h-4 text-[var(--foreground)] group-hover:text-[var(--accent)] transition-colors duration-200"
        />
      </span>
      <span className="type-tech text-[var(--muted)] group-hover:text-[var(--foreground)] transition-colors duration-200">
        {label}
      </span>
    </button>
  );
}
