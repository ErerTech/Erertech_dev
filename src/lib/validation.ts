import type {
  ContactFormPayload,
  CurrencyCode,
  ProjectInquiryPayload,
  ValidationResult,
} from '../types';

export const BUDGET_OPTIONS: Record<CurrencyCode, string[]> = {
  USD: [
    'Under $5,000',
    '$5,000 – $15,000',
    '$15,000 – $40,000',
    '$40,000+',
    "Let's discuss",
  ],
  ETB: [
    'Under 500,000 ETB',
    '500,000 – 1,500,000 ETB',
    '1,500,000 – 4,000,000 ETB',
    '4,000,000+ ETB',
    "Let's discuss",
  ],
};

export const TIMELINE_OPTIONS: string[] = [
  'Within 1 month',
  '1 – 3 months',
  '3 – 6 months',
  '6+ months',
  "Flexible / Let's discuss",
];

export const SERVICE_OPTIONS: string[] = [
  'Software Development',
  'Website Development',
  'Mobile Applications',
  'Enterprise Systems',
  'Technology Consulting',
  'Cybersecurity',
];

export const CONTACT_SERVICE_OPTIONS: string[] = [...SERVICE_OPTIONS, 'General Inquiry'];

const EMAIL_REGEX = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,63}$/i;
const CONTROL_CHARS_REGEX = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const LINE_BREAK_REGEX = /[\r\n]+/g;
const URL_MATCH_REGEX = /https?:\/\/|www\./gi;

export function cleanText(value: unknown, maxLength = 2000): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(CONTROL_CHARS_REGEX, '')
    .replace(/\r\n?/g, '\n')
    .trim()
    .slice(0, maxLength);
}

export function cleanSingleLine(value: unknown, maxLength = 200): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(CONTROL_CHARS_REGEX, '')
    .replace(LINE_BREAK_REGEX, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

export function isValidEmail(email: string): boolean {
  if (typeof email !== 'string') return false;
  if (/[\r\n]/.test(email)) return false;
  const normalized = email.trim();
  if (normalized.length < 5 || normalized.length > 254) return false;
  if (normalized.includes('..')) return false;
  return EMAIL_REGEX.test(normalized);
}

export function countUrls(text: string): number {
  if (!text) return 0;
  const matches = text.match(URL_MATCH_REGEX);
  return matches ? matches.length : 0;
}

export function validateContactForm(payload: Partial<ContactFormPayload>): ValidationResult {
  const errors: Record<string, string> = {};

  const fullName = cleanSingleLine(payload.fullName, 120);
  const rawEmail = typeof payload.email === 'string' ? payload.email : '';
  const email = rawEmail.trim();
  const company = cleanSingleLine(payload.company, 140);
  const phone = cleanSingleLine(payload.phone, 40);
  const service = cleanSingleLine(payload.service, 100);
  const message = cleanText(payload.message, 4000);

  if (fullName.length < 2) {
    errors.fullName = 'Please enter your full name (at least 2 characters).';
  }

  if (!email) {
    errors.email = 'Please enter your email address.';
  } else if (!isValidEmail(rawEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (company.length > 140) {
    errors.company = 'Company name must be 140 characters or fewer.';
  }

  if (phone) {
    const digitsOnly = phone.replace(/[\s\-+().]/g, '');
    if (digitsOnly.length < 7 || digitsOnly.length > 20 || !/^\+?[\d\s\-().]+$/.test(phone)) {
      errors.phone = 'Please enter a valid phone number or leave it blank.';
    }
  }

  if (!service) {
    errors.service = 'Please select a service of interest.';
  } else if (!CONTACT_SERVICE_OPTIONS.includes(service)) {
    errors.service = 'Please select one of the listed services.';
  }

  if (message.length < 15) {
    errors.message = 'Please share at least a brief overview (15+ characters).';
  } else if (countUrls(message) > 5) {
    errors.message = 'Please limit links in your message to 5 or fewer.';
  }

  if (payload.consent !== true) {
    errors.consent = 'Please confirm you agree to our Privacy Policy before submitting.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateProjectStep(
  step: number,
  payload: Partial<ProjectInquiryPayload>,
): ValidationResult {
  const errors: Record<string, string> = {};

  if (step === 1) {
    if (!Array.isArray(payload.services) || payload.services.length === 0) {
      errors.services = 'Select at least one service to continue.';
    } else {
      const cleaned = payload.services
        .map((s) => cleanSingleLine(s, 80))
        .filter((s) => SERVICE_OPTIONS.includes(s));
      if (cleaned.length === 0) {
        errors.services = 'Please select at least one valid ErerTech service.';
      }
    }
  }

  if (step === 2) {
    const title = cleanSingleLine(payload.projectTitle, 160);
    const description = cleanText(payload.description, 5000);
    const goals = cleanText(payload.goals, 2000);

    if (title.length < 3) {
      errors.projectTitle = 'Please provide a short project title or topic (3+ characters).';
    }
    if (description.length < 20) {
      errors.description =
        'Please describe your project requirements (at least 20 characters).';
    } else if (countUrls(description) > 5) {
      errors.description = 'Please limit links in your project overview to 5 or fewer.';
    }
    if (goals && countUrls(goals) > 5) {
      errors.goals = 'Please limit links in business objectives to 5 or fewer.';
    }
  }

  if (step === 3) {
    const currency = payload.currency;
    if (currency !== 'USD' && currency !== 'ETB') {
      errors.currency = 'Select USD or ETB currency.';
    }
    const budgetRange = cleanSingleLine(payload.budgetRange, 80);
    if (!budgetRange) {
      errors.budgetRange = 'Select a budget range or choose "Let\'s discuss".';
    } else if (
      (currency === 'USD' || currency === 'ETB') &&
      !BUDGET_OPTIONS[currency].includes(budgetRange)
    ) {
      errors.budgetRange = 'Please select one of the listed budget ranges.';
    }
    const timeline = cleanSingleLine(payload.timeline, 80);
    if (!timeline) {
      errors.timeline = 'Select a target timeline.';
    } else if (!TIMELINE_OPTIONS.includes(timeline)) {
      errors.timeline = 'Please select one of the listed timelines.';
    }
  }

  if (step === 4) {
    const fullName = cleanSingleLine(payload.fullName, 120);
    const rawEmail = typeof payload.email === 'string' ? payload.email : '';
    const email = rawEmail.trim();
    const phone = cleanSingleLine(payload.phone, 40);

    if (fullName.length < 2) {
      errors.fullName = 'Please enter your full name (at least 2 characters).';
    }
    if (!email) {
      errors.email = 'Please enter your email address.';
    } else if (!isValidEmail(rawEmail)) {
      errors.email = 'Please enter a valid email address.';
    }
    if (phone) {
      const digitsOnly = phone.replace(/[\s\-+().]/g, '');
      if (digitsOnly.length < 7 || digitsOnly.length > 20 || !/^\+?[\d\s\-().]+$/.test(phone)) {
        errors.phone = 'Please enter a valid phone number or leave it blank.';
      }
    }
  }

  if (step === 5) {
    if (payload.consent !== true) {
      errors.consent = 'Please confirm privacy consent before submitting.';
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateProjectInquiry(
  payload: Partial<ProjectInquiryPayload>,
): ValidationResult {
  const combinedErrors: Record<string, string> = {};
  for (let step = 1; step <= 5; step += 1) {
    const stepResult = validateProjectStep(step, payload);
    Object.assign(combinedErrors, stepResult.errors);
  }
  return {
    valid: Object.keys(combinedErrors).length === 0,
    errors: combinedErrors,
  };
}

export interface SanitizedContactData {
  fullName: string;
  email: string;
  company: string;
  phone: string;
  service: string;
  message: string;
  consent: true;
}

export interface SanitizedProjectInquiryData {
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
  consent: true;
}

export function sanitizeContactPayload(
  payload: Partial<ContactFormPayload>,
): SanitizedContactData {
  return {
    fullName: cleanSingleLine(payload.fullName, 120),
    email: cleanSingleLine(payload.email, 254).toLowerCase(),
    company: cleanSingleLine(payload.company, 140),
    phone: cleanSingleLine(payload.phone, 40),
    service: cleanSingleLine(payload.service, 100),
    message: cleanText(payload.message, 4000),
    consent: true,
  };
}

export function sanitizeProjectInquiryPayload(
  payload: Partial<ProjectInquiryPayload>,
): SanitizedProjectInquiryData {
  const uniqueServices = Array.isArray(payload.services)
    ? Array.from(
        new Set(
          payload.services
            .map((s) => cleanSingleLine(s, 80))
            .filter((s) => SERVICE_OPTIONS.includes(s)),
        ),
      )
    : [];

  return {
    services: uniqueServices,
    projectTitle: cleanSingleLine(payload.projectTitle, 160),
    description: cleanText(payload.description, 5000),
    goals: cleanText(payload.goals, 2000),
    currency: payload.currency === 'ETB' ? 'ETB' : 'USD',
    budgetRange: cleanSingleLine(payload.budgetRange, 80),
    timeline: cleanSingleLine(payload.timeline, 80),
    fullName: cleanSingleLine(payload.fullName, 120),
    email: cleanSingleLine(payload.email, 254).toLowerCase(),
    company: cleanSingleLine(payload.company, 140),
    phone: cleanSingleLine(payload.phone, 40),
    consent: true,
  };
}
