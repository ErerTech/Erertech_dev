import type { CompanyConfig, SocialPlatformKey } from '../types';

/**
 * Centralized ErerTech company knowledge and configuration.
 *
 * Confirmed company facts live here as the single source of truth across
 * all pages, components, SEO structured data, and server-side email templates.
 *
 * Optional business channels (emails, phone, WhatsApp, office address,
 * Google Maps link, social profiles, founding year, registration details,
 * and working hours) intentionally remain `null` until verified by ErerTech.
 * UI components and JSON-LD builders conditionally render optional entries
 * only when populated—never displaying unverified or invented information.
 */
export const COMPANY_CONFIG: CompanyConfig = {
  // Core Confirmed Identity
  name: 'ErerTech',
  domain: 'erertech.dev',
  website: 'https://erertech.dev',
  country: 'Ethiopia',
  city: 'Addis Ababa',
  region: 'East Africa',
  coordinates: '09°01′N 38°45′E',
  timezone: 'Africa/Addis_Ababa',
  utcOffsetLabel: 'UTC +03:00',
  language: 'English',
  languageCode: 'en',

  // Official Brand System
  brandColors: {
    orange: '#FF5700',
    white: '#FFFFFF',
    black: '#101010',
  },
  tagline: "We engineer what's next.",
  primaryHeadline: "We engineer what's next.",
  brandStatement: 'Built in Addis Ababa. Engineered for the world.',
  altBrandStatement: 'Engineering technology. Empowering tomorrow.',
  intro:
    'ErerTech is a software engineering studio based in Addis Ababa, Ethiopia. We build digital products, enterprise systems and secure technology solutions for ambitious businesses.',

  // Optional Contact & Office Details (leave `null` until confirmed)
  contact: {
    mainEmail: null,
    salesEmail: null,
    supportEmail: null,
    careersEmail: null,
    securityContact: null,
    phone: null,
    whatsapp: null,
    officeAddress: null,
    googleMapsUrl: null,
    workingHours: null,
  },

  // Optional Legal & Company Profile (leave `null` until confirmed)
  legal: {
    foundingYear: null,
    businessRegistration: null,
  },

  // Optional Social Profiles (set `url` to a verified https:// profile URL when active)
  socialLinks: [
    { key: 'linkedin', label: 'LinkedIn', url: null },
    { key: 'instagram', label: 'Instagram', url: null },
    { key: 'facebook', label: 'Facebook', url: null },
    { key: 'github', label: 'GitHub', url: null },
    { key: 'youtube', label: 'YouTube', url: null },
    { key: 'x', label: 'X', url: null },
  ],
};

/**
 * Official transparent ErerTech brand assets served from `/public/assets/aistudio/`.
 * Light mode uses black assets; dark mode switches automatically to white assets.
 */
export const BRAND_ASSETS = {
  symbolBlack: '/assets/aistudio/logo_black_9c1301c4.png',
  lockupBlack: '/assets/aistudio/logo_black_1_66235d5f.png',
  symbolWhite: '/assets/aistudio/logo_white_40b0ba33.png',
  lockupWhite: '/assets/aistudio/logo_white1_9e6d6d5e.png',
} as const;

export interface ActiveSocialLink {
  key: SocialPlatformKey;
  label: string;
  url: string;
}

export interface ConfiguredContactChannel {
  key:
    | 'mainEmail'
    | 'salesEmail'
    | 'supportEmail'
    | 'securityContact'
    | 'phone'
    | 'whatsapp'
    | 'officeAddress'
    | 'workingHours';
  label: string;
  value: string;
  href?: string;
  external?: boolean;
  secondaryLink?: {
    label: string;
    href: string;
  };
}

export function normalizeOptionalString(value: string | null | undefined): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function isValidHttpUrl(value: string | null | undefined): boolean {
  const normalized = normalizeOptionalString(value);
  if (!normalized) return false;
  try {
    const parsed = new URL(normalized);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function getActiveSocialLinks(config: CompanyConfig = COMPANY_CONFIG): ActiveSocialLink[] {
  return config.socialLinks
    .filter((link): link is { key: SocialPlatformKey; label: string; url: string } =>
      isValidHttpUrl(link.url),
    )
    .map((link) => ({
      key: link.key,
      label: link.label,
      url: link.url.trim(),
    }));
}

export function getTelHref(phone: string | null | undefined): string | null {
  const normalized = normalizeOptionalString(phone);
  if (!normalized) return null;
  const cleaned = normalized.replace(/[^+\d]/g, '');
  return cleaned.length >= 6 ? `tel:${cleaned}` : null;
}

export function getWhatsAppUrl(whatsapp: string | null | undefined): string | null {
  const normalized = normalizeOptionalString(whatsapp);
  if (!normalized) return null;
  if (isValidHttpUrl(normalized)) {
    return normalized;
  }
  const digits = normalized.replace(/\D/g, '');
  return digits.length >= 7 ? `https://wa.me/${digits}` : null;
}

export function getConfiguredContactChannels(
  config: CompanyConfig = COMPANY_CONFIG,
): ConfiguredContactChannel[] {
  const channels: ConfiguredContactChannel[] = [];
  const { contact } = config;

  const mainEmail = normalizeOptionalString(contact.mainEmail);
  if (mainEmail) {
    channels.push({
      key: 'mainEmail',
      label: 'Email',
      value: mainEmail,
      href: `mailto:${mainEmail}`,
    });
  }

  const salesEmail = normalizeOptionalString(contact.salesEmail);
  if (salesEmail) {
    channels.push({
      key: 'salesEmail',
      label: 'Sales & New Projects',
      value: salesEmail,
      href: `mailto:${salesEmail}`,
    });
  }

  const supportEmail = normalizeOptionalString(contact.supportEmail);
  if (supportEmail) {
    channels.push({
      key: 'supportEmail',
      label: 'Support',
      value: supportEmail,
      href: `mailto:${supportEmail}`,
    });
  }

  const securityContact = normalizeOptionalString(contact.securityContact);
  if (securityContact) {
    const isEmail = securityContact.includes('@') && !securityContact.startsWith('http');
    const isUrl = isValidHttpUrl(securityContact);
    channels.push({
      key: 'securityContact',
      label: 'Security Contact',
      value: securityContact,
      href: isEmail ? `mailto:${securityContact}` : isUrl ? securityContact : undefined,
      external: isUrl,
    });
  }

  const phone = normalizeOptionalString(contact.phone);
  if (phone) {
    channels.push({
      key: 'phone',
      label: 'Phone',
      value: phone,
      href: getTelHref(phone) ?? undefined,
    });
  }

  const whatsapp = normalizeOptionalString(contact.whatsapp);
  if (whatsapp) {
    channels.push({
      key: 'whatsapp',
      label: 'WhatsApp',
      value: whatsapp,
      href: getWhatsAppUrl(whatsapp) ?? undefined,
      external: true,
    });
  }

  const officeAddress = normalizeOptionalString(contact.officeAddress);
  const googleMapsUrl = isValidHttpUrl(contact.googleMapsUrl)
    ? normalizeOptionalString(contact.googleMapsUrl)
    : null;

  if (officeAddress) {
    channels.push({
      key: 'officeAddress',
      label: 'Office',
      value: officeAddress,
      secondaryLink: googleMapsUrl
        ? { label: 'Open in Google Maps', href: googleMapsUrl }
        : undefined,
    });
  } else if (googleMapsUrl) {
    channels.push({
      key: 'officeAddress',
      label: 'Location Map',
      value: 'View on Google Maps',
      href: googleMapsUrl,
      external: true,
    });
  }

  const workingHours = normalizeOptionalString(contact.workingHours);
  if (workingHours) {
    channels.push({
      key: 'workingHours',
      label: 'Working Hours',
      value: workingHours,
    });
  }

  return channels;
}

export function hasDirectContactInfo(config: CompanyConfig = COMPANY_CONFIG): boolean {
  return getConfiguredContactChannels(config).length > 0;
}

export function getCopyrightYearRange(
  currentYear: number,
  config: CompanyConfig = COMPANY_CONFIG,
): string {
  const foundingYear = config.legal.foundingYear;
  if (
    typeof foundingYear === 'number' &&
    Number.isInteger(foundingYear) &&
    foundingYear > 1990 &&
    foundingYear < currentYear
  ) {
    return `${foundingYear}–${currentYear}`;
  }
  return String(currentYear);
}
