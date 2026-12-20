import type { FooterNavigation, NavItem } from '../types';
import { SERVICES } from './services';

/**
 * Centralized navigation configuration for desktop header,
 * full-screen mobile drawer, footer columns, and discipline marquee.
 */
export const DESKTOP_NAV: NavItem[] = [
  { label: 'Services', to: '/services', hasMegaMenu: true },
  { label: 'Work', to: '/work' },
  { label: 'Studio', to: '/studio' },
  { label: 'Insights', to: '/insights' },
];

export const MOBILE_NAV: NavItem[] = [
  { label: 'Home', to: '/' },
  { label: 'Services', to: '/services' },
  { label: 'Work', to: '/work' },
  { label: 'Studio', to: '/studio' },
  { label: 'Industries', to: '/industries' },
  { label: 'Technologies', to: '/technologies' },
  { label: 'Insights', to: '/insights' },
  { label: 'Careers', to: '/careers' },
  { label: 'Contact', to: '/contact' },
];

export const FOOTER_COLUMNS: FooterNavigation = {
  studio: [
    { label: 'About', to: '/studio' },
    { label: 'Work', to: '/work' },
    { label: 'Insights', to: '/insights' },
    { label: 'Careers', to: '/careers' },
    { label: 'Contact', to: '/contact' },
  ],
  services: SERVICES.map((service) => ({
    label: service.name,
    to: service.route,
  })),
  explore: [
    { label: 'Industries', to: '/industries' },
    { label: 'Technologies', to: '/technologies' },
    { label: 'Start a Project', to: '/start-project' },
  ],
};

export const MARQUEE_ITEMS: string[] = [
  'SOFTWARE ENGINEERING',
  'WEB DEVELOPMENT',
  'MOBILE APPLICATIONS',
  'ENTERPRISE SYSTEMS',
  'TECHNOLOGY CONSULTING',
  'CYBERSECURITY',
];
