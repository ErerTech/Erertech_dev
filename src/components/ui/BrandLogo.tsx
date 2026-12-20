import { BRAND_ASSETS } from '../../config/company';
import { useTheme } from '../../hooks/useTheme';

interface BrandLogoProps {
  variant?: 'horizontal' | 'stacked' | 'symbol';
  forceMode?: 'light' | 'dark';
  className?: string;
  symbolClassName?: string;
}

/**
 * Official ErerTech brand mark using the supplied transparent PNG assets.
 * Switches automatically between black mark (light mode) and white mark (dark mode).
 */
export function BrandLogo({
  variant = 'horizontal',
  forceMode,
  className = '',
  symbolClassName = 'h-7 w-auto',
}: BrandLogoProps) {
  const { resolvedTheme } = useTheme();
  const mode = forceMode ?? resolvedTheme;

  if (variant === 'stacked') {
    const src = mode === 'dark' ? BRAND_ASSETS.lockupWhite : BRAND_ASSETS.lockupBlack;
    return (
      <img
        src={src}
        alt="ErerTech — Software engineering studio in Addis Ababa, Ethiopia"
        decoding="async"
        className={`block w-auto select-none object-contain ${className}`}
        draggable={false}
      />
    );
  }

  const symbolSrc = mode === 'dark' ? BRAND_ASSETS.symbolWhite : BRAND_ASSETS.symbolBlack;

  if (variant === 'symbol') {
    return (
      <img
        src={symbolSrc}
        alt="ErerTech mountain mark"
        decoding="async"
        className={`block select-none object-contain ${symbolClassName} ${className}`}
        draggable={false}
      />
    );
  }

  return (
    <span className={`inline-flex items-center gap-3 select-none whitespace-nowrap shrink-0 ${className}`}>
      <img
        src={symbolSrc}
        alt=""
        aria-hidden="true"
        decoding="async"
        className={`block object-contain ${symbolClassName}`}
        draggable={false}
      />
      <span
        className={`font-display text-[1.15rem] tracking-[0.14em] leading-none uppercase ${
          mode === 'dark' ? 'text-white' : 'text-[#101010]'
        }`}
      >
        <strong className="font-bold">ERER</strong>
        <span className="font-normal">TECH</span>
      </span>
    </span>
  );
}

/**
 * Miniature geometric twin-peak separator matching the supplied ErerTech mountain geometry.
 */
export function MountainSeparator({ className = 'w-4 h-3' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 92"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <path d="M5 86L46.5 6L76.5 86L44.8 22.8L5 86Z" fill="currentColor" />
      <path d="M60.5 43.2L77.5 6.2L114.5 76.5L77.2 18.2L60.5 43.2Z" fill="currentColor" />
    </svg>
  );
}
