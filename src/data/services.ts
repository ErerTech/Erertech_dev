import type { ServiceItem } from '../types';
import { getFaqsByServiceSlug } from './faqs';

export const SERVICES: ServiceItem[] = [
  {
    number: '01',
    slug: 'software-development',
    route: '/services/software-development',
    name: 'Software Development',
    shortName: 'Custom Software',
    tagline: 'Purpose-built software engineered around your operations.',
    shortDescription:
      'Purpose-built software designed around business processes, users and long-term growth.',
    heroTitle: 'Custom software engineered for durability.',
    heroSubtitle:
      'We architect, build, and modernize business applications and backend platforms designed around how your organization actually operates.',
    overview: [
      'Off-the-shelf software forces teams to bend core workflows around rigid assumptions. Custom software development aligns architecture, data models, and user interfaces directly with the rules that differentiate your business.',
      'At ErerTech, we focus on clean domain modeling, resilient API design, automated testing, and maintainable codebases that remain dependable as transaction volume, staff count, and integration requirements expand.',
    ],
    challenges: [
      'Disconnected spreadsheets and manual workarounds slowing down daily operations.',
      'Legacy software that is costly to update and difficult to integrate with modern services.',
      'Off-the-shelf tools charging per-seat fees while still missing critical domain workflows.',
      'Performance bottlenecks appearing as customer traffic or reporting demands grow.',
    ],
    capabilities: [
      {
        title: 'Custom Business Applications',
        description:
          'Internal tools and operational software built specifically around your roles, approval paths, and business logic.',
      },
      {
        title: 'SaaS Development',
        description:
          'Multi-tenant software products designed with clean account isolation, subscription workflows, and observable performance.',
      },
      {
        title: 'API Development',
        description:
          'Well-documented REST and typed service interfaces that reliably connect internal tools, mobile apps, and external partners.',
      },
      {
        title: 'Cloud Applications',
        description:
          'Containerized and cloud-ready applications engineered for predictable deployment, scaling, and fault isolation.',
      },
      {
        title: 'System Integration',
        description:
          'Bridging accounting, payment gateways, inventory databases, and third-party APIs into unified data pipelines.',
      },
      {
        title: 'Process Automation',
        description:
          'Replacing repetitive reconciliation, document routing, and reporting tasks with auditable automated workflows.',
      },
      {
        title: 'Software Modernization',
        description:
          'Incremental re-architecture of aging systems to improve reliability, maintainability, and deployment safety without disruptive downtime.',
      },
      {
        title: 'Maintenance and Support',
        description:
          'Structured post-launch monitoring, dependency hygiene, defect resolution, and planned feature evolution.',
      },
    ],
    approach: [
      {
        step: '01 / Domain Discovery',
        detail:
          'Map business rules, edge cases, data flows, and failure modes with the people who use the system daily.',
      },
      {
        step: '02 / System Architecture',
        detail:
          'Select data schemas, service boundaries, security controls, and deployment topology before writing production code.',
      },
      {
        step: '03 / Iterative Delivery',
        detail:
          'Ship working increments in short cycles with automated tests, code reviews, and stakeholder walkthroughs.',
      },
      {
        step: '04 / Operational Handover',
        detail:
          'Deliver documentation, observability dashboards, runbooks, and structured maintenance options.',
      },
    ],
    benefits: [
      'Full alignment with proprietary workflows and regional operational needs.',
      'Clear ownership of source code, data schemas, and deployment infrastructure.',
      'Reduced operational errors through validation and automated integrations.',
      'Maintainable architecture that lowers long-term change costs.',
    ],
    technologiesNote:
      'Technology choices are selected per project based on reliability, team maintainability, and hosting constraints. Representative stack options include:',
    suggestedTechnologies: ['TypeScript', 'Node.js', 'Python', 'PostgreSQL', 'Docker', 'REST / GraphQL'],
    faqs: getFaqsByServiceSlug('software-development'),
    relatedSlugs: ['enterprise-systems', 'web-development', 'cybersecurity'],
    illustrationKey: 'software',
  },
  {
    number: '02',
    slug: 'web-development',
    route: '/services/web-development',
    name: 'Website Development',
    shortName: 'Website Development',
    tagline: 'Editorial websites and web applications built for speed and clarity.',
    shortDescription:
      'High-performance websites and digital experiences built with modern design and engineering.',
    heroTitle: 'Websites and web platforms with visual precision.',
    heroSubtitle:
      'From flagship corporate platforms to interactive web applications and customer portals, we combine editorial design with disciplined frontend and backend engineering.',
    overview: [
      'Your website is often the first engineering artifact a customer, partner, or investor experiences. Slow page loads, generic templates, or inconsistent mobile layouts immediately erode credibility.',
      'ErerTech designs and builds websites and web applications from first principles: clear typographic hierarchy, semantic HTML, accessible interaction patterns, fast asset delivery, and search-ready technical foundations.',
    ],
    challenges: [
      'Outdated websites that fail to reflect the quality and ambition of the organization.',
      'Slow load times on mobile networks hurting engagement and conversion.',
      'Rigid templates that make content updates fragile or visually inconsistent.',
      'Poor accessibility, weak technical SEO, and fragmented analytics foundations.',
    ],
    capabilities: [
      {
        title: 'Corporate Websites',
        description:
          'Distinctive brand websites with clear storytelling, responsive layouts, and maintainable content architecture.',
      },
      {
        title: 'Web Applications',
        description:
          'Interactive browser-based tools, dashboards, and client workspaces built for responsiveness and reliability.',
      },
      {
        title: 'E-commerce Platforms',
        description:
          'Structured digital storefronts with clean catalog discovery, checkout flows, and local or international payment integration.',
      },
      {
        title: 'Customer Portals',
        description:
          'Authenticated self-service web portals where clients track requests, review documents, and manage accounts.',
      },
      {
        title: 'Content Management Systems',
        description:
          'Flexible publishing workflows that let internal teams update pages, articles, and catalogs without breaking design consistency.',
      },
      {
        title: 'Progressive Web Applications',
        description:
          'Installable web experiences resilient to intermittent connectivity with smart caching strategies.',
      },
      {
        title: 'UI/UX Design',
        description:
          'Information architecture, wireframes, responsive design systems, and interactive prototypes grounded in user clarity.',
      },
      {
        title: 'Performance Optimization',
        description:
          'Core Web Vitals audits, bundle optimization, image pipelines, and semantic technical SEO improvements.',
      },
    ],
    approach: [
      {
        step: '01 / Information Architecture',
        detail:
          'Clarify audience journeys, page hierarchy, and conversion paths before visual styling begins.',
      },
      {
        step: '02 / Visual System & Prototyping',
        detail:
          'Establish typography, layout grids, light/dark behavior, and interactive motion prototypes.',
      },
      {
        step: '03 / Production Engineering',
        detail:
          'Implement clean component architecture, CMS schemas, semantic markup, and responsive testing.',
      },
      {
        step: '04 / Quality & SEO Verification',
        detail:
          'Audit accessibility, keyboard navigation, structured metadata, and network performance prior to release.',
      },
    ],
    benefits: [
      'Distinctive visual presentation free from generic template patterns.',
      'Fast loading across both fiber connections and mobile data networks.',
      'WCAG-minded accessibility and clean technical SEO foundations.',
      'Structured component libraries that simplify future page additions.',
    ],
    technologiesNote:
      'Web engineering stacks are matched to content complexity, rendering requirements, and hosting preferences. Representative options include:',
    suggestedTechnologies: ['React', 'TypeScript', 'Next.js', 'Tailwind CSS', 'Vite', 'GSAP'],
    faqs: getFaqsByServiceSlug('web-development'),
    relatedSlugs: ['software-development', 'mobile-development', 'technology-consulting'],
    illustrationKey: 'web',
  },
  {
    number: '03',
    slug: 'mobile-development',
    route: '/services/mobile-development',
    name: 'Mobile Applications',
    shortName: 'Mobile Apps',
    tagline: 'Focused mobile products engineered for everyday reliability.',
    shortDescription:
      'Intuitive mobile experiences for Android, iOS and cross-platform environments.',
    heroTitle: 'Mobile applications designed for real-world conditions.',
    heroSubtitle:
      'We engineer responsive Android, iOS, and cross-platform mobile applications that stay intuitive on diverse devices and variable network connections.',
    overview: [
      'Across Ethiopia and international markets alike, mobile phones are the primary computing device for customers and field teams. A reliable mobile application respects battery life, screen diversity, touch ergonomics, and intermittent connectivity.',
      'ErerTech designs and builds mobile products with clean local state management, resilient synchronization, secure authentication, and smooth native-feeling interactions.',
    ],
    challenges: [
      'Sluggish interfaces on mid-range Android hardware that cause user drop-off.',
      'Apps that lose user input or break when mobile data drops briefly.',
      'Duplicated engineering effort across separate Android and iOS codebases.',
      'Insecure local storage or poorly structured API communication.',
    ],
    capabilities: [
      {
        title: 'Android Applications',
        description:
          'Reliable Android experiences tuned for broad device compatibility, performance, and Play Store release standards.',
      },
      {
        title: 'iOS Applications',
        description:
          'Polished iOS applications respecting Apple human interface conventions, privacy controls, and smooth motion.',
      },
      {
        title: 'Cross-Platform Development',
        description:
          'Shared-codebase mobile architecture that accelerates delivery across Android and iOS without sacrificing interface quality.',
      },
      {
        title: 'Mobile Interface Design',
        description:
          'Thumb-friendly navigation, clear typographic hierarchy, and tactile interaction flows tailored to small screens.',
      },
      {
        title: 'Mobile Backend Integration',
        description:
          'Low-overhead APIs, push notification pipelines, offline caching, and secure token handling.',
      },
      {
        title: 'Application Maintenance',
        description:
          'OS compatibility updates, crash diagnostics, performance profiling, and iterative release management.',
      },
    ],
    approach: [
      {
        step: '01 / Context & Device Mapping',
        detail:
          'Define target hardware tiers, connectivity assumptions, and primary mobile tasks.',
      },
      {
        step: '02 / Mobile Flow Prototyping',
        detail:
          'Validate screen transitions, error states, and touch ergonomics before full engineering.',
      },
      {
        step: '03 / Resilient App Engineering',
        detail:
          'Build modular UI screens, offline-tolerant data layers, and secure API integration.',
      },
      {
        step: '04 / Store Release & Monitoring',
        detail:
          'Prepare release builds, store metadata guidelines, and post-launch stability checks.',
      },
    ],
    benefits: [
      'Consistent usability across a wide spectrum of Android and iOS devices.',
      'Graceful behavior during low-bandwidth or temporary offline states.',
      'Thoughtful security around credentials, session tokens, and user privacy.',
      'Clean release pipelines for predictable feature updates.',
    ],
    technologiesNote:
      'Mobile architectures are chosen based on native hardware access, release cadence, and long-term maintenance goals. Representative options include:',
    suggestedTechnologies: ['React Native', 'Flutter', 'Kotlin', 'Swift', 'TypeScript', 'REST APIs'],
    faqs: getFaqsByServiceSlug('mobile-development'),
    relatedSlugs: ['software-development', 'web-development', 'cybersecurity'],
    illustrationKey: 'mobile',
  },
  {
    number: '04',
    slug: 'enterprise-systems',
    route: '/services/enterprise-systems',
    name: 'Enterprise Systems',
    shortName: 'Enterprise Systems',
    tagline: 'Connected operational platforms built for visibility and control.',
    shortDescription:
      'Connected business platforms that simplify operations, improve visibility and support growth.',
    heroTitle: 'Enterprise platforms that unify complex operations.',
    heroSubtitle:
      'We design and engineer integrated ERP, CRM, inventory, HR, and workflow systems that give leadership accurate visibility across departments.',
    overview: [
      'Growing organizations often outgrow isolated tools faster than expected. Finance runs in one system, inventory in another, HR on spreadsheets, and management reports require days of manual consolidation.',
      'ErerTech designs modular enterprise platforms that connect departments around a single source of truth, enforce role-based approvals, and generate clear operational reporting.',
    ],
    challenges: [
      'Siloed department data creating conflicting figures between operations and finance.',
      'Slow manual approval chains with limited audit trails.',
      'Inventory discrepancies across branches, warehouses, or distribution points.',
      'Difficulty generating timely management dashboards without manual exports.',
    ],
    capabilities: [
      {
        title: 'Enterprise Resource Planning (ERP)',
        description:
          'Modular operational suites uniting procurement, operations, finance, and branch coordination.',
      },
      {
        title: 'Customer Relationship Management (CRM)',
        description:
          'Structured pipeline tracking, account histories, and service workflows tailored to your sales process.',
      },
      {
        title: 'HR Management Systems',
        description:
          'Employee records, attendance, leave workflows, onboarding checklists, and role-based personnel administration.',
      },
      {
        title: 'Inventory Management',
        description:
          'Real-time stock movement tracking, multi-warehouse transfers, reorder thresholds, and reconciliation logs.',
      },
      {
        title: 'Financial Management',
        description:
          'Structured invoicing, expense tracking, approval controls, and auditable financial ledger integrations.',
      },
      {
        title: 'Business Intelligence & Reporting',
        description:
          'Operational dashboards and scheduled reporting built directly on verified transactional data.',
      },
      {
        title: 'Workflow Automation',
        description:
          'Multi-step departmental approvals, notifications, and escalation paths with full audit history.',
      },
      {
        title: 'System Integration',
        description:
          'Connecting legacy databases, banking interfaces, and external tools into cohesive enterprise data flows.',
      },
    ],
    approach: [
      {
        step: '01 / Process & Data Audit',
        detail:
          'Document existing workflows across departments, data sources, and compliance requirements.',
      },
      {
        step: '02 / Modular Blueprint',
        detail:
          'Prioritize high-impact modules for phased rollout so teams adopt changes smoothly.',
      },
      {
        step: '03 / Role & Audit Engineering',
        detail:
          'Implement fine-grained permissions, validation rules, and immutable audit logs across core actions.',
      },
      {
        step: '04 / Phased Rollout & Training',
        detail:
          'Support data migration planning, pilot validation, and operational documentation.',
      },
    ],
    benefits: [
      'Single reliable view of operational, inventory, and financial status.',
      'Clear accountability through role-based access and activity logs.',
      'Phased delivery that avoids risky all-at-once organizational disruption.',
      'Flexible architecture adaptable to local regulatory and reporting needs.',
    ],
    technologiesNote:
      'Enterprise systems prioritize transactional integrity, auditability, and predictable scaling. Representative stack choices include:',
    suggestedTechnologies: ['PostgreSQL', 'TypeScript', 'Node.js', 'Python', 'React', 'Docker'],
    faqs: getFaqsByServiceSlug('enterprise-systems'),
    relatedSlugs: ['software-development', 'technology-consulting', 'cybersecurity'],
    illustrationKey: 'enterprise',
  },
  {
    number: '05',
    slug: 'technology-consulting',
    route: '/services/technology-consulting',
    name: 'Technology Consulting',
    shortName: 'Tech Consulting',
    tagline: 'Clear architectural direction before major engineering spend.',
    shortDescription:
      'Strategic technology guidance for organizations modernizing their digital operations.',
    heroTitle: 'Technical clarity for high-stakes decisions.',
    heroSubtitle:
      'We help leadership teams evaluate systems, plan digital modernization, design scalable IT architecture, and adopt emerging tools with pragmatism.',
    overview: [
      'Technology mistakes are most expensive before a single line of production code is written—or when organizations invest in tools that do not fit their operational reality.',
      'ErerTech provides grounded, vendor-neutral engineering advisory. We translate business objectives into concrete technical roadmaps, realistic architecture specifications, and clear build-versus-buy evaluations.',
    ],
    challenges: [
      'Uncertainty around whether to build custom software, modernize legacy systems, or adopt commercial platforms.',
      'Fragmented IT infrastructure making cloud migration or security compliance hard to plan.',
      'Hype around AI and automation without clear ROI or data-readiness assessment.',
      'Difficulty scoping vendor proposals or establishing internal engineering standards.',
    ],
    capabilities: [
      {
        title: 'Digital Transformation Planning',
        description:
          'Sequenced modernization roadmaps prioritizing operational bottlenecks and realistic organizational change.',
      },
      {
        title: 'Technology Strategy',
        description:
          'Aligning software investments, team capabilities, and platform choices with multi-year business goals.',
      },
      {
        title: 'IT Architecture Design',
        description:
          'System blueprints covering application boundaries, data governance, resilience, and integration standards.',
      },
      {
        title: 'Cloud Adoption Planning',
        description:
          'Evaluating cloud, hybrid, and on-premise tradeoffs across cost, latency, compliance, and reliability.',
      },
      {
        title: 'Business Process Improvement',
        description:
          'Mapping operational bottlenecks to determine where software genuinely eliminates friction.',
      },
      {
        title: 'Technology Evaluation',
        description:
          'Objective technical reviews of third-party software, vendor proposals, and existing codebases.',
      },
      {
        title: 'AI Adoption Strategy',
        description:
          'Pragmatic assessment of data readiness, governance, privacy risks, and high-value automation use cases.',
      },
    ],
    approach: [
      {
        step: '01 / Current-State Assessment',
        detail:
          'Review existing systems, operational pain points, data flows, and organizational constraints.',
      },
      {
        step: '02 / Tradeoff Analysis',
        detail:
          'Compare architectural options transparently across cost, complexity, timeline, and risk.',
      },
      {
        step: '03 / Actionable Roadmap',
        detail:
          'Deliver clear architecture diagrams, phased milestones, and technical specifications.',
      },
      {
        step: '04 / Execution Alignment',
        detail:
          'Support leadership during implementation, whether executed internally or alongside ErerTech.',
      },
    ],
    benefits: [
      'Lower risk of costly software rewrites or mismatched vendor contracts.',
      'Clear documentation shared across executive leadership and technical teams.',
      'Pragmatic evaluation of cloud and AI initiatives grounded in business value.',
      'Actionable phased plans rather than abstract slide decks.',
    ],
    technologiesNote:
      'Our consulting practice remains technology-neutral, evaluating tools strictly against organizational needs, total cost of ownership, and maintainability.',
    suggestedTechnologies: ['Architecture Blueprints', 'Cloud Topology', 'API Governance', 'Data Modeling'],
    faqs: getFaqsByServiceSlug('technology-consulting'),
    relatedSlugs: ['enterprise-systems', 'software-development', 'cybersecurity'],
    illustrationKey: 'consulting',
  },
  {
    number: '06',
    slug: 'cybersecurity',
    route: '/services/cybersecurity',
    name: 'Cybersecurity',
    shortName: 'Cybersecurity',
    tagline: 'Security-focused architecture and organizational resilience.',
    shortDescription:
      'Security-focused architecture, data protection and organizational security solutions.',
    heroTitle: 'Security built into architecture, not bolted on after.',
    heroSubtitle:
      'We help organizations design resilient systems, strengthen access controls, protect sensitive data, and establish practical security governance.',
    overview: [
      'As organizations digitize finance, customer records, and internal operations, security becomes a foundational engineering discipline rather than an optional checklist.',
      'ErerTech embeds security-by-design across software architecture, cloud infrastructure, identity controls, and operational policies—reducing exposure while keeping systems practical for everyday teams.',
    ],
    challenges: [
      'Weak identity and access controls leaving sensitive operational data over-exposed.',
      'Applications deployed without threat modeling, input validation, or audit logging.',
      'Cloud environments with misconfigured permissions, secrets, or backup policies.',
      'Lack of documented incident response procedures or staff security awareness.',
    ],
    capabilities: [
      {
        title: 'Security Architecture',
        description:
          'Threat modeling, network segmentation, and defense-in-depth reviews for new and existing systems.',
      },
      {
        title: 'Data Protection',
        description:
          'Encryption-in-transit and at-rest design, key hygiene, backup integrity, and data minimization practices.',
      },
      {
        title: 'Identity & Access Management',
        description:
          'Least-privilege role design, multi-factor authentication workflows, and centralized access reviews.',
      },
      {
        title: 'Security Monitoring',
        description:
          'Structured audit logging, anomaly alerting strategies, and operational visibility across critical services.',
      },
      {
        title: 'Cloud Security',
        description:
          'Hardening cloud accounts, container workloads, secrets management, and deployment pipelines.',
      },
      {
        title: 'Governance & Compliance',
        description:
          'Practical security policies, risk registers, and technical controls aligned with organizational obligations.',
      },
      {
        title: 'Security Awareness',
        description:
          'Clear team guidance covering phishing resilience, credential hygiene, and safe data handling.',
      },
      {
        title: 'Organizational Security Planning',
        description:
          'Prioritized risk roadmaps, incident readiness playbooks, and recovery planning tailored to team size.',
      },
    ],
    approach: [
      {
        step: '01 / Risk & Exposure Mapping',
        detail:
          'Identify critical data assets, trust boundaries, and highest-impact threat scenarios.',
      },
      {
        step: '02 / Control Design',
        detail:
          'Specify practical technical and procedural safeguards prioritized by risk reduction.',
      },
      {
        step: '03 / Architecture Hardening',
        detail:
          'Implement authentication, authorization, logging, and deployment security controls.',
      },
      {
        step: '04 / Readiness & Governance',
        detail:
          'Document incident procedures, review cadences, and operational security baselines.',
      },
    ],
    benefits: [
      'Lower likelihood of data breaches, unauthorized access, and operational disruption.',
      'Security controls engineered to fit team workflows instead of blocking productivity.',
      'Clear audit trails and access governance for leadership oversight.',
      'Stronger confidence from enterprise customers and partners.',
    ],
    technologiesNote:
      'Security controls are designed around industry standards, least-privilege principles, and verifiable engineering practices.',
    suggestedTechnologies: ['IAM / OAuth / OIDC', 'TLS & Encryption', 'Audit Logging', 'Zero-Trust Patterns'],
    faqs: getFaqsByServiceSlug('cybersecurity'),
    relatedSlugs: ['software-development', 'enterprise-systems', 'technology-consulting'],
    illustrationKey: 'cybersecurity',
  },
];

export function getServiceBySlug(slug: string): ServiceItem | undefined {
  return SERVICES.find((service) => service.slug === slug);
}
