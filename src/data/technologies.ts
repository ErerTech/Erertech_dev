import type { TechnologyCategory } from '../types';

/**
 * Configurable technology ecosystem reference.
 * Represents modern engineering tools evaluated and applied according to project fit.
 */
export const TECHNOLOGY_ECOSYSTEM_NOTE =
  'We select technologies strictly around long-term maintainability, security, and operational fit. The tools below represent the modern engineering ecosystem we evaluate and work within across web, mobile, enterprise, and security engagements.';

export const TECHNOLOGY_CATEGORIES: TechnologyCategory[] = [
  {
    id: 'frontend',
    label: 'Frontend',
    description: 'Accessible, fast browser interfaces and design systems.',
    items: [
      { name: 'React', role: 'Component UI architecture', confirmed: true },
      { name: 'TypeScript', role: 'Type-safe frontend engineering', confirmed: true },
      { name: 'Next.js', role: 'Server-rendered & hybrid web apps', confirmed: true },
      { name: 'Tailwind CSS', role: 'Token-driven styling systems', confirmed: true },
      { name: 'Three.js / WebGL', role: 'Interactive technical visuals', confirmed: true },
      { name: 'GSAP', role: 'Precision motion choreography', confirmed: true },
    ],
  },
  {
    id: 'backend',
    label: 'Backend',
    description: 'Resilient APIs, domain services, and integration pipelines.',
    items: [
      { name: 'Node.js', role: 'Event-driven web & API services', confirmed: true },
      { name: 'Python', role: 'Backend platforms & data services', confirmed: true },
      { name: 'Go', role: 'High-concurrency infrastructure services', confirmed: true },
      { name: 'Express / Fastify', role: 'Structured HTTP API layers', confirmed: true },
      { name: 'REST & OpenAPI', role: 'Contract-first service interfaces', confirmed: true },
      { name: 'GraphQL', role: 'Typed multi-client data queries', confirmed: true },
    ],
  },
  {
    id: 'mobile',
    label: 'Mobile',
    description: 'Native and cross-platform applications for Android and iOS.',
    items: [
      { name: 'React Native', role: 'Cross-platform mobile apps', confirmed: true },
      { name: 'Flutter', role: 'Unified multi-platform UI', confirmed: true },
      { name: 'Kotlin', role: 'Native Android engineering', confirmed: true },
      { name: 'Swift', role: 'Native iOS engineering', confirmed: true },
    ],
  },
  {
    id: 'database',
    label: 'Database',
    description: 'Transactional integrity, caching, and analytical storage.',
    items: [
      { name: 'PostgreSQL', role: 'Relational & transactional data', confirmed: true },
      { name: 'Redis', role: 'Low-latency caching & queues', confirmed: true },
      { name: 'SQLite', role: 'Embedded & edge data storage', confirmed: true },
      { name: 'MongoDB', role: 'Flexible document workloads', confirmed: true },
    ],
  },
  {
    id: 'cloud',
    label: 'Cloud',
    description: 'Scalable hosting, storage, and distributed infrastructure.',
    items: [
      { name: 'AWS', role: 'Cloud compute & managed services', confirmed: true },
      { name: 'Google Cloud', role: 'Container & data cloud services', confirmed: true },
      { name: 'Cloudflare', role: 'Edge routing, DNS & DDoS protection', confirmed: true },
      { name: 'Linux Infrastructure', role: 'On-premise & hybrid deployments', confirmed: true },
    ],
  },
  {
    id: 'devops',
    label: 'DevOps',
    description: 'Repeatable builds, automated testing, and deployment safety.',
    items: [
      { name: 'Docker', role: 'Reproducible service containers', confirmed: true },
      { name: 'GitHub Actions', role: 'Automated CI/CD pipelines', confirmed: true },
      { name: 'Terraform', role: 'Infrastructure as code', confirmed: true },
      { name: 'Nginx', role: 'Reverse proxy & TLS termination', confirmed: true },
    ],
  },
  {
    id: 'design',
    label: 'Design',
    description: 'Systematic interface design, prototyping, and accessibility.',
    items: [
      { name: 'Figma', role: 'Design systems & interactive prototypes', confirmed: true },
      { name: 'WCAG 2.2 AA', role: 'Accessible contrast & keyboard flows', confirmed: true },
      { name: 'Design Tokens', role: 'Consistent light/dark visual systems', confirmed: true },
      { name: 'SVG / Motion Systems', role: 'Lightweight vector graphics', confirmed: true },
    ],
  },
  {
    id: 'security',
    label: 'Security',
    description: 'Identity protection, data integrity, and defensive architecture.',
    items: [
      { name: 'OAuth 2.0 / OIDC', role: 'Modern identity & federated access', confirmed: true },
      { name: 'TLS & Encryption', role: 'Data protection in transit & at rest', confirmed: true },
      { name: 'OWASP Practices', role: 'Application security baselines', confirmed: true },
      { name: 'Audit Logging', role: 'Traceable operational security events', confirmed: true },
    ],
  },
];
