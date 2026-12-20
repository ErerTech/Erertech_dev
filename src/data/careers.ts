import type { JobOpening } from '../types';

/**
 * Confirmed open positions.
 * Keep empty until real vacancies are approved by ErerTech leadership.
 * Never invent fictional job openings.
 */
export const OPEN_POSITIONS: JobOpening[] = [];

export const STUDIO_PRINCIPLES = [
  {
    number: '01',
    title: 'Craft over shortcuts',
    description:
      'We care about architecture, typography, accessibility, and code clarity. Shortcuts that create silent maintenance burdens are never worth the temporary speed.',
  },
  {
    number: '02',
    title: 'Honest engineering',
    description:
      'We communicate tradeoffs plainly, document assumptions clearly, and measure success by how reliably software performs in daily use.',
  },
  {
    number: '03',
    title: 'Local insight, global standards',
    description:
      'Operating from Addis Ababa gives us direct fluency in regional business realities while holding our design and code to international engineering benchmarks.',
  },
  {
    number: '04',
    title: 'Security as a baseline',
    description:
      'Every engineer shares responsibility for data protection, clean access control, and resilient system design.',
  },
];
