import type { ProjectItem } from '../types';

/**
 * Centralized portfolio data.
 * Entries marked `isConcept: true` are clearly labeled "Concept project" in the UI
 * and represent architectural/product design studies rather than real client engagements.
 * Unpublished entries (`published: false`) are automatically excluded from public views.
 */
export const PROJECTS: ProjectItem[] = [
  {
    title: 'Enterprise Operations Platform',
    slug: 'enterprise-operations-platform',
    category: 'Enterprise Systems',
    description:
      'A unified multi-branch operations workspace bringing procurement, warehouse stock, approvals, and financial summaries into one structured interface.',
    year: 'Concept Study',
    coverImage: 'concept:enterprise-ops',
    gallery: ['concept:enterprise-ops-grid', 'concept:enterprise-ops-flow'],
    challenge:
      'Mid-sized distribution and service organizations frequently manage branch stock, supplier invoices, and approval queues across disconnected spreadsheets, causing reconciliation delays and blind spots for leadership.',
    solution:
      'This concept architecture models a modular web platform with role-scoped branch views, deterministic approval workflows, ledger-ready stock movement logs, and clear tabular reporting.',
    technologies: ['TypeScript', 'React', 'Node.js', 'PostgreSQL', 'Role-Based Access Control'],
    results: [
      'Demonstrates unified inventory, procurement, and approval state in a single operational interface.',
      'Illustrates audit-friendly transaction logs and multi-branch visibility.',
      'Concept study — built to showcase ErerTech architectural and interface capabilities.',
    ],
    published: true,
    isConcept: true,
    scopeSummary: 'System Architecture · Operational UI · Workflow Modeling',
    visualType: 'enterprise-ops',
  },
  {
    title: 'Mobile Commerce Experience',
    slug: 'mobile-commerce-experience',
    category: 'Mobile Applications',
    description:
      'A lightweight mobile shopping and order-tracking concept engineered for fast browsing, low-bandwidth resilience, and transparent checkout.',
    year: 'Concept Study',
    coverImage: 'concept:mobile-commerce',
    gallery: ['concept:mobile-commerce-screens', 'concept:mobile-commerce-checkout'],
    challenge:
      'Heavy mobile retail apps with oversized media and fragile network handling struggle on variable mobile data connections, creating abandoned carts and frustrated repeat shoppers.',
    solution:
      'This product concept pairs progressive catalog caching, clear thumb-zone navigation, compact checkout steps, and resilient order-status synchronization for both Android and iOS environments.',
    technologies: ['React Native', 'TypeScript', 'Offline Cache Layer', 'REST APIs'],
    results: [
      'Demonstrates thumb-friendly navigation and streamlined multi-step checkout flows.',
      'Models graceful retry states and low-bandwidth catalog browsing.',
      'Concept study — built to showcase ErerTech mobile product design and engineering.',
    ],
    published: true,
    isConcept: true,
    scopeSummary: 'Mobile UX · Cross-Platform Architecture · Offline Resilience',
    visualType: 'mobile-commerce',
  },
  {
    title: 'Digital Service Portal',
    slug: 'digital-service-portal',
    category: 'Website Development',
    description:
      'An accessible citizen and customer service portal designed for clear application intake, document submission, and real-time request tracking.',
    year: 'Concept Study',
    coverImage: 'concept:digital-portal',
    gallery: ['concept:digital-portal-intake', 'concept:digital-portal-status'],
    challenge:
      'Public and institutional service portals often bury key tasks under dense menus, unclear document requirements, and inaccessible forms that force users back to in-person counters.',
    solution:
      'This portal concept organizes services by plain-language user intent, guides applicants through validated step-by-step intake forms, and surfaces transparent status milestones with WCAG AA legibility.',
    technologies: ['React', 'TypeScript', 'Tailwind CSS', 'Accessible Forms', 'Security Architecture'],
    results: [
      'Demonstrates accessible, high-contrast public-service information architecture.',
      'Models structured request intake, status tracking, and security-conscious document handling.',
      'Concept study — built to showcase ErerTech web engineering and UX discipline.',
    ],
    published: true,
    isConcept: true,
    scopeSummary: 'Information Architecture · Accessible Web App · Service Design',
    visualType: 'digital-portal',
  },
];
