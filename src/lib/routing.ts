import { SERVICE_OPTIONS } from './validation';
import { SERVICES } from '../data/services';

export interface NotFoundContext {
  label: string;
  headline: string;
  description: string;
  secondaryTo: string;
  secondaryLabel: string;
}

/**
 * Determines whether a navigation target should be highlighted as active
 * for the current route pathname.
 */
export function isRouteActive(pathname: string, target: string): boolean {
  const normalizedPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  const normalizedTarget = target === '/' ? '/' : target.replace(/\/+$/, '');

  if (normalizedTarget === '/') {
    return normalizedPath === '/';
  }
  return (
    normalizedPath === normalizedTarget ||
    normalizedPath.startsWith(`${normalizedTarget}/`)
  );
}

/**
 * Resolves a `?service=` query parameter (slug or service name) to a valid
 * canonical `SERVICE_OPTIONS` label for pre-filling `/contact` or `/start-project`.
 */
export function resolvePreselectedService(param: string | null): string | null {
  if (!param) return null;
  const cleaned = param.trim().toLowerCase();
  if (!cleaned) return null;

  const exactOption = SERVICE_OPTIONS.find(
    (opt) => opt.toLowerCase() === cleaned,
  );
  if (exactOption) return exactOption;

  const bySlug = SERVICES.find(
    (s) =>
      s.slug.toLowerCase() === cleaned ||
      s.name.toLowerCase() === cleaned ||
      s.shortName.toLowerCase() === cleaned,
  );
  if (bySlug) {
    const mapped = SERVICE_OPTIONS.find((opt) => {
      const lower = opt.toLowerCase();
      return (
        lower === bySlug.name.toLowerCase() ||
        lower.includes(bySlug.shortName.toLowerCase()) ||
        (bySlug.slug === 'software-development' && lower.includes('software')) ||
        (bySlug.slug === 'web-development' && lower.includes('website')) ||
        (bySlug.slug === 'mobile-development' && lower.includes('mobile')) ||
        (bySlug.slug === 'enterprise-systems' && lower.includes('enterprise')) ||
        (bySlug.slug === 'technology-consulting' && lower.includes('consulting')) ||
        (bySlug.slug === 'cybersecurity' && lower.includes('cybersecurity'))
      );
    });
    if (mapped) return mapped;
  }

  return null;
}

/**
 * Provides section-aware recovery messaging when a visitor hits an unknown
 * dynamic slug (such as `/work/unknown`, `/insights/unknown`, `/careers/unknown`,
 * or `/services/unknown`).
 */
export function resolveNotFoundContext(pathname: string): NotFoundContext {
  if (pathname.startsWith('/work/')) {
    return {
      label: 'ERROR 404 / STUDY NOT FOUND',
      headline: "That project study isn't on this ridge",
      description:
        'The study URL you requested does not match a published concept project or case study on erertech.dev.',
      secondaryTo: '/work',
      secondaryLabel: 'Browse all work',
    };
  }

  if (pathname.startsWith('/insights/')) {
    return {
      label: 'ERROR 404 / ARTICLE NOT FOUND',
      headline: "We couldn't find that insight article",
      description:
        'The article address you followed may have moved or does not correspond to a published engineering note.',
      secondaryTo: '/insights',
      secondaryLabel: 'Browse all insights',
    };
  }

  if (pathname.startsWith('/careers/')) {
    return {
      label: 'ERROR 404 / ROLE NOT FOUND',
      headline: 'That role is not currently published',
      description:
        'ErerTech only publishes confirmed open positions. Visit our careers page to review our studio culture or send a general introduction.',
      secondaryTo: '/careers',
      secondaryLabel: 'View careers',
    };
  }

  if (pathname.startsWith('/services/')) {
    return {
      label: 'ERROR 404 / DISCIPLINE NOT FOUND',
      headline: 'That service route does not exist',
      description:
        'Explore our six core engineering disciplines—from custom software and websites to enterprise systems and cybersecurity.',
      secondaryTo: '/services',
      secondaryLabel: 'Explore all services',
    };
  }

  return {
    label: 'ERROR 404 / ROUTE NOT FOUND',
    headline: "You've reached unfamiliar terrain",
    description:
      'The address you followed does not correspond to a current page on erertech.dev. Return to the homepage or explore our capabilities below.',
    secondaryTo: '/services',
    secondaryLabel: 'Explore services',
  };
}
