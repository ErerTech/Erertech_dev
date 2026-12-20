import type { ApproachStep } from '../types';

export const APPROACH_STEPS: ApproachStep[] = [
  {
    number: '01',
    title: 'Discover',
    summary:
      'Understand the business, users, objectives and technical requirements.',
    deliverables: [
      'Stakeholder interviews & workflow mapping',
      'Technical constraint & risk analysis',
      'Clear project scope & success criteria',
    ],
    visualKey: 'discover',
  },
  {
    number: '02',
    title: 'Strategize',
    summary:
      'Define the product roadmap, architecture, technology choices and delivery priorities.',
    deliverables: [
      'System architecture & data blueprint',
      'Technology stack & integration plan',
      'Phased milestone schedule',
    ],
    visualKey: 'strategize',
  },
  {
    number: '03',
    title: 'Design',
    summary:
      'Create clear user journeys, interfaces and interactive prototypes.',
    deliverables: [
      'Information architecture & user flows',
      'Responsive UI system & typography',
      'Interactive clickable prototypes',
    ],
    visualKey: 'design',
  },
  {
    number: '04',
    title: 'Engineer',
    summary:
      'Build maintainable software with scalable architecture and security-conscious engineering.',
    deliverables: [
      'Modular frontend & backend codebases',
      'Security controls & automated tests',
      'Iterative working demos',
    ],
    visualKey: 'engineer',
  },
  {
    number: '05',
    title: 'Launch',
    summary:
      'Validate functionality, accessibility, performance and deployment readiness.',
    deliverables: [
      'End-to-end QA & accessibility checks',
      'Performance & security verification',
      'Production deployment & handover docs',
    ],
    visualKey: 'launch',
  },
  {
    number: '06',
    title: 'Evolve',
    summary:
      'Maintain, monitor, improve and support digital products as requirements change.',
    deliverables: [
      'Reliability monitoring & updates',
      'Structured maintenance & security patches',
      'Iterative product improvements',
    ],
    visualKey: 'evolve',
  },
];
