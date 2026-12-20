export type ThemePreference = 'system' | 'light' | 'dark';
export type ResolvedTheme = 'light' | 'dark';

export type SocialPlatformKey =
  | 'linkedin'
  | 'instagram'
  | 'facebook'
  | 'github'
  | 'youtube'
  | 'x';

export interface BrandColors {
  orange: string;
  white: string;
  black: string;
}

export interface SocialLink {
  key: SocialPlatformKey;
  label: string;
  url: string | null;
}

export interface CompanyContactConfig {
  mainEmail: string | null;
  salesEmail: string | null;
  supportEmail: string | null;
  careersEmail: string | null;
  securityContact: string | null;
  phone: string | null;
  whatsapp: string | null;
  officeAddress: string | null;
  googleMapsUrl: string | null;
  workingHours: string | null;
}

export interface CompanyLegalConfig {
  foundingYear: number | null;
  businessRegistration: string | null;
}

export interface CompanyConfig {
  name: string;
  domain: string;
  website: string;
  city: string;
  country: string;
  region: string;
  coordinates: string;
  timezone: string;
  utcOffsetLabel: string;
  language: string;
  languageCode: string;
  brandColors: BrandColors;
  tagline: string;
  primaryHeadline: string;
  brandStatement: string;
  altBrandStatement: string;
  intro: string;
  contact: CompanyContactConfig;
  legal: CompanyLegalConfig;
  socialLinks: SocialLink[];
}

export interface NavItem {
  label: string;
  to: string;
  hasMegaMenu?: boolean;
}

export interface FooterNavigation {
  studio: NavItem[];
  services: NavItem[];
  explore: NavItem[];
}

export type ServiceSlug =
  | 'software-development'
  | 'web-development'
  | 'mobile-development'
  | 'enterprise-systems'
  | 'technology-consulting'
  | 'cybersecurity';

export interface ServiceFAQ {
  question: string;
  answer: string;
}

export type FAQCategory = 'general' | 'service';

export interface FAQItem extends ServiceFAQ {
  id: string;
  category: FAQCategory;
  serviceSlug?: ServiceSlug;
}

export interface ServiceCapability {
  title: string;
  description: string;
}

export interface ServiceItem {
  number: string;
  slug: string;
  route: string;
  name: string;
  shortName: string;
  tagline: string;
  shortDescription: string;
  heroTitle: string;
  heroSubtitle: string;
  overview: string[];
  challenges: string[];
  capabilities: ServiceCapability[];
  approach: { step: string; detail: string }[];
  benefits: string[];
  technologiesNote: string;
  suggestedTechnologies: string[];
  faqs: ServiceFAQ[];
  relatedSlugs: string[];
  illustrationKey:
    | 'software'
    | 'web'
    | 'mobile'
    | 'enterprise'
    | 'consulting'
    | 'cybersecurity';
}

export interface ProjectItem {
  title: string;
  slug: string;
  category: string;
  description: string;
  year: string;
  coverImage: string;
  gallery: string[];
  challenge: string;
  solution: string;
  technologies: string[];
  results: string[];
  published: boolean;
  isConcept: boolean;
  scopeSummary: string;
  visualType: 'enterprise-ops' | 'mobile-commerce' | 'digital-portal';
}

export interface ApproachStep {
  number: string;
  title: string;
  summary: string;
  deliverables: string[];
  visualKey: 'discover' | 'strategize' | 'design' | 'engineer' | 'launch' | 'evolve';
}

export interface TechnologyItem {
  name: string;
  role: string;
  confirmed: boolean;
}

export interface TechnologyCategory {
  id: string;
  label: string;
  description: string;
  items: TechnologyItem[];
}

export interface IndustryItem {
  id: string;
  name: string;
  summary: string;
  opportunities: string[];
  focusAreas: string[];
  diagramType:
    | 'finance'
    | 'healthcare'
    | 'education'
    | 'government'
    | 'retail'
    | 'logistics'
    | 'manufacturing'
    | 'realestate'
    | 'agriculture'
    | 'startups';
}

export interface ArticleSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface ArticleItem {
  slug: string;
  title: string;
  category: string;
  readingTime: string;
  summary: string;
  coverVariant: 'scalability' | 'custom-software' | 'security-by-design';
  featured: boolean;
  sections: ArticleSection[];
  keyTakeaways: string[];
}

export interface JobOpening {
  slug: string;
  title: string;
  department: string;
  location: string;
  type: string;
  summary: string;
  responsibilities: string[];
  qualifications: string[];
  published: boolean;
}

export interface ContactFormPayload {
  fullName: string;
  email: string;
  company: string;
  phone: string;
  service: string;
  message: string;
  consent: boolean;
  website?: string; // honeypot
  startedAt?: number; // client render timestamp for bot-speed check
  submissionId?: string; // client idempotency key for duplicate prevention
}

export type CurrencyCode = 'USD' | 'ETB';

export interface ProjectInquiryPayload {
  services: string[];
  projectTitle: string;
  description: string;
  goals: string;
  currency: CurrencyCode;
  budgetRange: string;
  timeline: string;
  fullName: string;
  email: string;
  company: string;
  phone: string;
  consent: boolean;
  website?: string; // honeypot
  startedAt?: number; // client render timestamp for bot-speed check
  submissionId?: string; // client idempotency key for duplicate prevention
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export interface InquiryApiResponse {
  ok: boolean;
  status:
    | 'delivered'
    | 'not_configured'
    | 'validation_error'
    | 'rate_limited'
    | 'duplicate'
    | 'error';
  deliveryConfigured: boolean;
  referenceId?: string;
  retryAfterSeconds?: number;
  message: string;
  errors?: Record<string, string>;
}
