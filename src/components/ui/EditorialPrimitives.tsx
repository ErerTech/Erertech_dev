import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowUp, ArrowUpRight } from 'lucide-react';
import { useMagnetic } from '../../hooks/useMagnetic';

interface SectionLabelProps {
  text: string;
  index?: string;
  showIndicator?: boolean;
  className?: string;
}

export function SectionLabel({
  text,
  index,
  showIndicator = false,
  className = '',
}: SectionLabelProps) {
  return (
    <div className={`inline-flex items-center gap-3 type-tech text-[var(--muted)] ${className}`}>
      {showIndicator && (
        <span
          aria-hidden="true"
          className="inline-block w-1.5 h-1.5 bg-[var(--accent)] shrink-0"
        />
      )}
      {index && (
        <span className="text-[var(--accent-text)] font-medium">{index}</span>
      )}
      <span>{text}</span>
    </div>
  );
}

interface DirectionalArrowProps {
  direction?: 'up-right' | 'down' | 'up';
  className?: string;
}

/**
 * Paired directional icon that glides cleanly across a clipped slot on
 * parent `.group` hover or keyboard focus.
 */
export function DirectionalArrow({
  direction = 'up-right',
  className = 'w-4 h-4',
}: DirectionalArrowProps) {
  const Icon =
    direction === 'down' ? ArrowDown : direction === 'up' ? ArrowUp : ArrowUpRight;

  return (
    <span className={`arrow-slot ${className}`} data-dir={direction} aria-hidden="true">
      <Icon className={`arrow-primary ${className}`} />
      <Icon className={`arrow-secondary ${className}`} />
    </span>
  );
}

interface ActionLinkProps {
  to: string;
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'text' | 'dark-on-orange';
  icon?: 'up-right' | 'down' | 'none';
  magnetic?: boolean;
  className?: string;
  onClick?: () => void;
}

export function ActionLink({
  to,
  children,
  variant = 'primary',
  icon = 'up-right',
  magnetic,
  className = '',
  onClick,
}: ActionLinkProps) {
  const isMagnetic =
    magnetic ?? (variant === 'primary' || variant === 'dark-on-orange');
  const magneticRef = useMagnetic<HTMLAnchorElement>({
    enabled: isMagnetic,
    maxPull: 7,
    strength: 0.22,
  });

  const iconEl =
    icon === 'up-right' ? (
      <DirectionalArrow direction="up-right" className="w-4 h-4" />
    ) : icon === 'down' ? (
      <DirectionalArrow direction="down" className="w-4 h-4" />
    ) : null;

  if (variant === 'primary') {
    return (
      <Link
        ref={magneticRef}
        to={to}
        onClick={onClick}
        className={`group inline-flex items-center justify-center gap-2.5 sm:gap-3 min-h-[44px] max-w-full px-5 sm:px-7 py-3.5 sm:py-4 text-sm font-medium tracking-[-0.01em] text-center sm:whitespace-nowrap bg-[var(--accent)] text-[#101010] hover:bg-[var(--accent-hover)] transition-colors duration-200 will-change-transform ${className}`}
      >
        <span>{children}</span>
        {iconEl}
      </Link>
    );
  }

  if (variant === 'dark-on-orange') {
    return (
      <Link
        ref={magneticRef}
        to={to}
        onClick={onClick}
        className={`group inline-flex items-center justify-center gap-2.5 sm:gap-3 min-h-[44px] max-w-full px-5 sm:px-7 py-3.5 sm:py-4 text-sm font-medium tracking-[-0.01em] text-center sm:whitespace-nowrap bg-[#101010] text-white hover:bg-[#1E1E1E] transition-colors duration-200 will-change-transform ${className}`}
      >
        <span>{children}</span>
        {iconEl}
      </Link>
    );
  }

  if (variant === 'secondary') {
    return (
      <Link
        to={to}
        onClick={onClick}
        className={`group inline-flex items-center justify-center gap-2.5 min-h-[44px] max-w-full px-4 sm:px-6 py-3.5 sm:py-4 text-sm font-medium tracking-[-0.01em] text-center sm:whitespace-nowrap border-b border-[var(--foreground)]/35 text-[var(--foreground)] hover:border-[var(--accent)] hover:text-[var(--accent-text)] transition-colors duration-200 ${className}`}
      >
        <span>{children}</span>
        {iconEl}
      </Link>
    );
  }

  return (
    <Link
      to={to}
      onClick={onClick}
      className={`group editorial-link min-h-[44px] sm:min-h-0 max-w-full text-sm sm:text-[15px] font-medium tracking-[-0.01em] text-[var(--foreground)] hover:text-[var(--accent-text)] transition-colors duration-200 sm:whitespace-nowrap ${className}`}
    >
      <span>{children}</span>
      {iconEl}
    </Link>
  );
}
