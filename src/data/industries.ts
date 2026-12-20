import type { IndustryItem } from '../types';

export const INDUSTRIES_INTRO =
  'Each sector carries distinct regulatory pressures, operational bottlenecks, and user expectations. Below are the digital engineering opportunities we help organizations explore across key industries.';

export const INDUSTRIES: IndustryItem[] = [
  {
    id: 'financial-services',
    name: 'Financial Services',
    summary:
      'High-integrity software, customer onboarding portals, reconciliation pipelines, and security-first architecture for banks, microfinance institutions, and fintech teams.',
    opportunities: [
      'Digital onboarding and KYC document intake workflows',
      'Automated transaction reconciliation and audit reporting',
      'Security architecture, IAM hardening, and compliance controls',
    ],
    focusAreas: ['Transactional Integrity', 'Access Governance', 'Auditability'],
    diagramType: 'finance',
  },
  {
    id: 'healthcare',
    name: 'Healthcare',
    summary:
      'Reliable clinic management platforms, patient portals, appointment scheduling, and privacy-conscious record systems built for everyday clinical clarity.',
    opportunities: [
      'Patient intake, scheduling, and lab result portals',
      'Inventory tracking for pharmaceuticals and medical supplies',
      'Data protection and role-scoped access for sensitive records',
    ],
    focusAreas: ['Patient Privacy', 'Operational Reliability', 'Accessible UI'],
    diagramType: 'healthcare',
  },
  {
    id: 'education',
    name: 'Education',
    summary:
      'Digital learning environments, institutional portals, admissions systems, and low-bandwidth student tools built for schools, universities, and training providers.',
    opportunities: [
      'Admissions, registrar, and academic administration platforms',
      'Mobile-friendly learning and assessment portals',
      'Campus communication and fee-tracking integrations',
    ],
    focusAreas: ['Low-Bandwidth UX', 'Role Portals', 'Long-Term Maintainability'],
    diagramType: 'education',
  },
  {
    id: 'government',
    name: 'Government',
    summary:
      'Accessible public-service portals, case management systems, and transparent digital workflows designed for clarity, security, and broad citizen reach.',
    opportunities: [
      'Self-service citizen portals and online application intake',
      'Inter-departmental workflow routing and document verification',
      'WCAG-accessible interfaces and resilient infrastructure planning',
    ],
    focusAreas: ['Public Accessibility', 'Transparency', 'Security Governance'],
    diagramType: 'government',
  },
  {
    id: 'retail-ecommerce',
    name: 'Retail and E-commerce',
    summary:
      'Fast digital storefronts, omnichannel inventory synchronization, and mobile shopping experiences engineered for repeat conversion and operational visibility.',
    opportunities: [
      'Custom e-commerce storefronts and mobile commerce apps',
      'Multi-branch stock synchronization and order management',
      'Customer account portals and supplier coordination',
    ],
    focusAreas: ['Page Speed', 'Inventory Sync', 'Mobile Checkout'],
    diagramType: 'retail',
  },
  {
    id: 'transportation-logistics',
    name: 'Transportation and Logistics',
    summary:
      'Dispatch coordination, fleet visibility, shipment tracking, and warehouse software connecting field operations with central management.',
    opportunities: [
      'Shipment tracking portals and proof-of-delivery mobile apps',
      'Route, dispatch, and warehouse handoff workflows',
      'Automated freight billing and operational reporting',
    ],
    focusAreas: ['Field Mobility', 'Real-Time Visibility', 'Offline Resilience'],
    diagramType: 'logistics',
  },
  {
    id: 'manufacturing',
    name: 'Manufacturing',
    summary:
      'Production scheduling, raw-material inventory, quality logs, and ERP integrations tailored to industrial operations and multi-site plants.',
    opportunities: [
      'Raw material procurement and warehouse tracking systems',
      'Production batch records and quality assurance checklists',
      'Executive cost, output, and downtime visibility dashboards',
    ],
    focusAreas: ['Process Traceability', 'ERP Integration', 'Operational Control'],
    diagramType: 'manufacturing',
  },
  {
    id: 'real-estate',
    name: 'Real Estate',
    summary:
      'Property discovery platforms, tenant portals, lease management workflows, and developer showcase websites built with visual authority.',
    opportunities: [
      'Editorial property and development showcase websites',
      'Tenant service requests, lease tracking, and billing portals',
      'CRM pipelines tailored to brokerage and sales teams',
    ],
    focusAreas: ['Editorial Presentation', 'Lease Workflows', 'Lead Qualification'],
    diagramType: 'realestate',
  },
  {
    id: 'agriculture',
    name: 'Agriculture',
    summary:
      'Supply-chain traceability, cooperative management tools, and offline-capable field collection apps designed for agricultural producers and exporters.',
    opportunities: [
      'Mobile field data collection for cooperatives and agronomists',
      'Harvest lot traceability, grading, and export documentation',
      'Input distribution and inventory coordination platforms',
    ],
    focusAreas: ['Offline-First Mobile', 'Traceability', 'Supply Chain'],
    diagramType: 'agriculture',
  },
  {
    id: 'startups-smes',
    name: 'Startups and SMEs',
    summary:
      'Focused MVP engineering, scalable product foundations, and pragmatic technical advisory helping ambitious teams launch cleanly without accumulating avoidable debt.',
    opportunities: [
      'Scoped MVP design and full-stack product engineering',
      'Architecture reviews and build-versus-buy roadmaps',
      'Clean web presence and investor-ready product execution',
    ],
    focusAreas: ['Focused Scope', 'Clean Foundations', 'Iterative Delivery'],
    diagramType: 'startups',
  },
];
