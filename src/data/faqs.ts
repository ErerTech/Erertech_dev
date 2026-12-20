import type { FAQItem, ServiceFAQ, ServiceSlug } from '../types';

/**
 * Centralized FAQ knowledge base for ErerTech.
 *
 * - `SERVICE_FAQS_BY_SLUG` powers individual service detail pages and their
 *   Schema.org `FAQPage` JSON-LD metadata.
 * - `GENERAL_FAQS` stores studio-wide questions grounded strictly in confirmed
 *   ErerTech facts for reuse across inquiry and studio touchpoints.
 */
export const SERVICE_FAQS_BY_SLUG: Record<ServiceSlug, ServiceFAQ[]> = {
  'software-development': [
    {
      question: 'When does custom software make more sense than configuring an existing tool?',
      answer:
        'Custom development is typically the stronger investment when a workflow is central to your competitive advantage, requires specialized regional integrations, or involves stitching together multiple paid tools with manual reconciliation.',
    },
    {
      question:
        'Can you modernize part of our existing software without rebuilding everything at once?',
      answer:
        'Yes. We often introduce clean APIs or replace high-friction modules incrementally so operations stay uninterrupted while technical debt is steadily retired.',
    },
    {
      question: 'How do you handle ownership and documentation?',
      answer:
        'Projects are structured with clear version control, architecture notes, and deployment documentation so your organization retains transparency and long-term control.',
    },
  ],
  'web-development': [
    {
      question: 'Will our team be able to update content after launch?',
      answer:
        'Yes. Depending on your publishing workflow, we can integrate a structured CMS or clean configuration files so your team edits copy, articles, and listings safely.',
    },
    {
      question: 'Do you handle both design and engineering?',
      answer:
        'Yes. Keeping interface design and frontend engineering closely aligned ensures motion, typography, and responsiveness behave faithfully in production.',
    },
    {
      question: 'How do you approach search engine visibility?',
      answer:
        'We build technical SEO directly into the architecture: semantic headings, unique page metadata, clean URLs, XML sitemaps, structured data, and fast rendering.',
    },
  ],
  'mobile-development': [
    {
      question: 'Should we choose native or cross-platform mobile development?',
      answer:
        'Cross-platform frameworks are often ideal when you want unified Android and iOS releases from a shared team. Native Android or iOS is preferable when deep platform-specific hardware integration is central to the product.',
    },
    {
      question: 'Can the mobile app connect to our existing backend systems?',
      answer:
        'Yes. We can integrate with existing APIs or build a dedicated mobile backend layer that optimizes payloads and authentication for mobile devices.',
    },
    {
      question: 'How do you design for intermittent network connectivity?',
      answer:
        'We design clear loading, retry, and local caching patterns so users understand app state and avoid losing form input when connections fluctuate.',
    },
  ],
  'enterprise-systems': [
    {
      question: 'Can we roll out an enterprise system one department at a time?',
      answer:
        'Yes. A phased rollout—starting with the highest-friction workflow such as inventory or approvals—reduces adoption risk and delivers measurable value earlier.',
    },
    {
      question: 'How do you handle permissions across branches and roles?',
      answer:
        'We design explicit role-based access control and audit trails into the core data model so every department sees and acts only on authorized records.',
    },
    {
      question: 'Can you integrate with existing accounting or legacy software?',
      answer:
        'Yes. We design clean import/export adapters and API bridges so existing systems can coexist cleanly during or after modernization.',
    },
  ],
  'technology-consulting': [
    {
      question:
        'Can we engage ErerTech for architecture and strategy before committing to a full build?',
      answer:
        'Yes. Starting with a focused discovery and architecture engagement clarifies scope, risks, and realistic budgets before full implementation begins.',
    },
    {
      question: 'Are your recommendations tied to specific software vendors?',
      answer:
        'No. Recommendations are evaluated based on fit, maintainability, licensing transparency, and regional operating conditions.',
    },
    {
      question: 'How do you approach AI adoption consulting?',
      answer:
        'We start with concrete operational problems, data quality, and privacy boundaries—identifying where AI adds measurable value and where deterministic software is safer and cheaper.',
    },
  ],
  cybersecurity: [
    {
      question: 'Can you integrate security reviews into a software project you build for us?',
      answer:
        'Yes. Security-by-design is part of our standard engineering lifecycle, covering threat modeling, input validation, least-privilege access, and secret handling from day one.',
    },
    {
      question: 'Do small and mid-sized organizations need formal cybersecurity planning?',
      answer:
        'Yes. Practical fundamentals—strong identity controls, verified backups, secure software configuration, and team awareness—significantly reduce risk without enterprise bureaucracy.',
    },
    {
      question: 'How do you balance strong security with user convenience?',
      answer:
        'We design controls around actual workflows—using clean session lifecycles, scoped permissions, and modern authentication so security supports daily operations.',
    },
  ],
};

export const GENERAL_FAQS: FAQItem[] = [
  {
    id: 'general-location-collaboration',
    category: 'general',
    question: 'Where is ErerTech based, and do you work with international organizations?',
    answer:
      'ErerTech is based in Addis Ababa, Ethiopia (Africa/Addis_Ababa, UTC +03:00) and collaborates with organizations across Ethiopia, East Africa, and international timezones.',
  },
  {
    id: 'general-project-scoping',
    category: 'general',
    question: 'How does a new project engagement begin?',
    answer:
      'Every engagement starts with structured discovery to clarify operational goals, architecture constraints, timeline, and budget scope before full engineering begins.',
  },
  {
    id: 'general-service-combination',
    category: 'general',
    question: 'Can we combine multiple services within one engagement?',
    answer:
      'Yes. Most digital initiatives span disciplines—for example pairing custom software or enterprise systems with web portals, mobile apps, and security architecture.',
  },
];

export const ALL_FAQS: FAQItem[] = [
  ...GENERAL_FAQS,
  ...(Object.entries(SERVICE_FAQS_BY_SLUG) as Array<[ServiceSlug, ServiceFAQ[]]>).flatMap(
    ([serviceSlug, items]) =>
      items.map((item, index) => ({
        id: `${serviceSlug}-${index + 1}`,
        category: 'service' as const,
        serviceSlug,
        question: item.question,
        answer: item.answer,
      })),
  ),
];

export function getFaqsByServiceSlug(slug: ServiceSlug): ServiceFAQ[] {
  return SERVICE_FAQS_BY_SLUG[slug] ?? [];
}

export function getGeneralFaqs(): FAQItem[] {
  return GENERAL_FAQS;
}
