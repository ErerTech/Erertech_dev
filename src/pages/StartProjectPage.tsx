import React, { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Info,
  Loader2,
} from 'lucide-react';
import { COMPANY_CONFIG } from '../config/company';
import { resolvePreselectedService } from '../lib/routing';
import {
  BUDGET_OPTIONS,
  SERVICE_OPTIONS,
  TIMELINE_OPTIONS,
  validateProjectInquiry,
  validateProjectStep,
} from '../lib/validation';
import type { CurrencyCode, InquiryApiResponse, ProjectInquiryPayload } from '../types';
import { PageSEO } from '../components/seo/PageSEO';
import { DirectionalArrow, SectionLabel } from '../components/ui/EditorialPrimitives';

const STEPS = [
  { number: 1, title: 'Services' },
  { number: 2, title: 'Requirements' },
  { number: 3, title: 'Budget & Timeline' },
  { number: 4, title: 'Contact Details' },
  { number: 5, title: 'Review & Submit' },
];

const INITIAL_INQUIRY: ProjectInquiryPayload = {
  services: [],
  projectTitle: '',
  description: '',
  goals: '',
  currency: 'USD',
  budgetRange: '',
  timeline: '',
  fullName: '',
  email: '',
  company: '',
  phone: '',
  consent: false,
  website: '',
};

const PROJECT_FIELD_IDS: Record<string, string> = {
  projectTitle: 'project-title',
  description: 'project-description',
  goals: 'project-goals',
  fullName: 'proj-fullName',
  email: 'proj-email',
  company: 'proj-company',
  phone: 'proj-phone',
  consent: 'proj-consent',
};

const FIELD_TO_STEP: Record<string, number> = {
  services: 1,
  projectTitle: 2,
  description: 2,
  goals: 2,
  currency: 3,
  budgetRange: 3,
  timeline: 3,
  fullName: 4,
  email: 4,
  company: 4,
  phone: 4,
  consent: 5,
};

function createSubmissionId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `prj-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function StartProjectPage() {
  const [searchParams] = useSearchParams();
  const preselectedService = resolvePreselectedService(searchParams.get('service'));
  const [step, setStep] = useState<number>(1);
  const [data, setData] = useState<ProjectInquiryPayload>(() => ({
    ...INITIAL_INQUIRY,
    services: preselectedService ? [preselectedService] : [],
  }));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [apiResult, setApiResult] = useState<InquiryApiResponse | null>(null);
  const [deliveredBrief, setDeliveredBrief] = useState<{
    referenceId?: string;
    message: string;
  } | null>(null);

  const inFlightRef = useRef(false);
  const startedAtRef = useRef<number>(Date.now());
  const submissionIdRef = useRef<string>(createSubmissionId());

  useEffect(() => {
    if (preselectedService) {
      setData((prev) =>
        prev.services.length > 0 ? prev : { ...prev, services: [preselectedService] },
      );
    }
  }, [preselectedService]);

  const focusFirstField = (fieldErrors: Record<string, string>) => {
    const firstKey = Object.keys(PROJECT_FIELD_IDS).find((k) => Boolean(fieldErrors[k]));
    if (!firstKey) return;
    window.requestAnimationFrame(() => {
      document.getElementById(PROJECT_FIELD_IDS[firstKey])?.focus();
    });
  };

  const updateField = <K extends keyof ProjectInquiryPayload>(
    key: K,
    value: ProjectInquiryPayload[K],
  ) => {
    setData((prev) => ({ ...prev, [key]: value }));
    submissionIdRef.current = createSubmissionId();
    if (apiResult?.status === 'duplicate') {
      setApiResult(null);
    }
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const toggleService = (serviceName: string) => {
    setData((prev) => {
      const exists = prev.services.includes(serviceName);
      const nextServices = exists
        ? prev.services.filter((s) => s !== serviceName)
        : [...prev.services, serviceName];
      return { ...prev, services: nextServices };
    });
    submissionIdRef.current = createSubmissionId();
    if (errors.services) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.services;
        return next;
      });
    }
  };

  const switchCurrency = (currency: CurrencyCode) => {
    setData((prev) => ({
      ...prev,
      currency,
      budgetRange: '',
    }));
    submissionIdRef.current = createSubmissionId();
  };

  const handleNext = () => {
    const check = validateProjectStep(step, data);
    if (!check.valid) {
      setErrors(check.errors);
      focusFirstField(check.errors);
      return;
    }
    setErrors({});
    setStep((s) => Math.min(5, s + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBack = () => {
    setErrors({});
    setStep((s) => Math.max(1, s - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReset = () => {
    setDeliveredBrief(null);
    setApiResult(null);
    setErrors({});
    setData({
      ...INITIAL_INQUIRY,
      services: preselectedService ? [preselectedService] : [],
    });
    setStep(1);
    startedAtRef.current = Date.now();
    submissionIdRef.current = createSubmissionId();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (inFlightRef.current) return;

    setApiResult(null);

    const check = validateProjectInquiry(data);
    if (!check.valid) {
      setErrors(check.errors);
      const earliestStep = Math.min(
        ...Object.keys(check.errors).map((key) => FIELD_TO_STEP[key] ?? 5),
      );
      if (earliestStep !== step) {
        setStep(earliestStep);
      }
      focusFirstField(check.errors);
      return;
    }

    inFlightRef.current = true;
    setSubmitting(true);

    try {
      const response = await fetch('/api/project-inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          startedAt: startedAtRef.current,
          submissionId: submissionIdRef.current,
        }),
      });

      const result = (await response.json().catch(() => null)) as InquiryApiResponse | null;
      if (!result) {
        setApiResult({
          ok: false,
          status: 'error',
          deliveryConfigured: false,
          message: 'Unexpected response from the server. Please try again shortly.',
        });
        return;
      }

      if (result.errors) {
        setErrors(result.errors);
        const earliestStep = Math.min(
          ...Object.keys(result.errors).map((key) => FIELD_TO_STEP[key] ?? 5),
        );
        if (earliestStep !== step) {
          setStep(earliestStep);
        }
        focusFirstField(result.errors);
      }

      if (response.ok && result.ok && result.status === 'delivered') {
        setDeliveredBrief({
          referenceId: result.referenceId,
          message: result.message,
        });
        setApiResult(result);
        setErrors({});
        startedAtRef.current = Date.now();
        submissionIdRef.current = createSubmissionId();
      } else {
        setApiResult({
          ...result,
          ok: false,
          status: result.status === 'delivered' ? 'error' : result.status,
        });
      }
    } catch {
      setApiResult({
        ok: false,
        status: 'error',
        deliveryConfigured: false,
        message: 'Could not connect to the project submission endpoint. Please check your connection and retry.',
      });
    } finally {
      inFlightRef.current = false;
      setSubmitting(false);
    }
  };

  const progress = (step / STEPS.length) * 100;

  return (
    <>
      <PageSEO
        title="Start a Project — ErerTech Project Inquiry"
        description="Scope your software, web, mobile, enterprise, consulting, or cybersecurity project with ErerTech in Addis Ababa."
        path="/start-project"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${COMPANY_CONFIG.website}/` },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Start a Project',
              item: `${COMPANY_CONFIG.website}/start-project`,
            },
          ],
        }}
      />

      <section className="border-b border-[var(--border)]">
        <div className="erer-container py-14 sm:py-24">
          <SectionLabel text="PROJECT INQUIRY" showIndicator />
          <h1 className="type-page mt-5 max-w-4xl">
            Scope what we&apos;ll build together
            <span className="text-[var(--accent)]">.</span>
          </h1>

          {/* Progress Indicator */}
          <div className="mt-10 max-w-4xl">
            <div className="flex flex-wrap items-center justify-between gap-4 type-tech text-[var(--muted)] mb-3">
              <span>
                STEP 0{step} OF 0{STEPS.length} — {STEPS[step - 1].title.toUpperCase()}
              </span>
              <span>{Math.round(progress)}%</span>
            </div>
            <div className="w-full h-1 bg-[var(--border)] overflow-hidden">
              <div
                className="h-full bg-[var(--accent)] transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <ol className="mt-4 hidden sm:grid grid-cols-5 gap-2">
              {STEPS.map((item) => (
                <li
                  key={item.number}
                  className={`text-xs font-mono-tech ${
                    item.number === step
                      ? 'text-[var(--accent-text)] font-medium'
                      : item.number < step
                        ? 'text-[var(--foreground)]'
                        : 'text-[var(--muted)]'
                  }`}
                >
                  0{item.number}. {item.title}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="erer-section">
        <div className="erer-container max-w-4xl">
          <form onSubmit={handleSubmit} noValidate>
            {/* Honeypot */}
            <div className="sr-only" aria-hidden="true">
              <label htmlFor="project-website">Leave blank</label>
              <input
                id="project-website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={data.website}
                onChange={(e) => updateField('website', e.target.value)}
              />
            </div>

            {/* STEP 1: Service Selection */}
            {step === 1 && (
              <div className="space-y-8">
                <div>
                  <h2 className="type-sub">Which disciplines does your project need?</h2>
                  <p className="text-base text-[var(--text)] mt-2">
                    Select one or more services that match your initiative.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {SERVICE_OPTIONS.map((serviceName, idx) => {
                    const checked = data.services.includes(serviceName);
                    return (
                      <button
                        key={serviceName}
                        type="button"
                        aria-pressed={checked}
                        onClick={() => toggleService(serviceName)}
                        className={`p-6 border text-left transition-colors flex items-start justify-between gap-4 ${
                          checked
                            ? 'border-[var(--accent)] bg-[var(--surface)]'
                            : 'border-[var(--border)] hover:border-[var(--foreground)]'
                        }`}
                      >
                        <div>
                          <div className="font-mono-tech text-xs text-[var(--accent-text)]">
                            0{idx + 1}
                          </div>
                          <div className="font-display text-xl font-medium mt-2">
                            {serviceName}
                          </div>
                        </div>
                        <span
                          aria-hidden="true"
                          className={`w-4 h-4 border mt-1 shrink-0 ${
                            checked
                              ? 'bg-[var(--accent)] border-[var(--accent)]'
                              : 'border-[var(--border)]'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>

                {errors.services && (
                  <p role="alert" className="text-sm text-[var(--accent-text)]">
                    {errors.services}
                  </p>
                )}
              </div>
            )}

            {/* STEP 2: Project Description & Requirements */}
            {step === 2 && (
              <div className="space-y-6">
                <div>
                  <h2 className="type-sub">Describe your project and requirements.</h2>
                  <p className="text-base text-[var(--text)] mt-2">
                    Plain language works best—outline the problem, intended users, and any
                    existing systems involved.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="project-title"
                    className="block type-tech text-[var(--foreground)] mb-2"
                  >
                    Project title or working name <span className="text-[var(--accent-text)]">*</span>
                  </label>
                  <input
                    id="project-title"
                    type="text"
                    value={data.projectTitle}
                    onChange={(e) => updateField('projectTitle', e.target.value)}
                    placeholder="e.g. Branch Inventory & Procurement Platform"
                    aria-invalid={Boolean(errors.projectTitle)}
                    aria-describedby={errors.projectTitle ? 'err-proj-title' : undefined}
                    className="w-full min-h-[48px] scroll-mt-24 px-4 py-3 bg-[var(--background)] border border-[var(--border)] text-base sm:text-sm text-[var(--foreground)] focus:border-[var(--accent)]"
                  />
                  {errors.projectTitle && (
                    <p id="err-proj-title" role="alert" className="text-xs text-[var(--accent-text)] mt-1.5">
                      {errors.projectTitle}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="project-description"
                    className="block type-tech text-[var(--foreground)] mb-2"
                  >
                    Project overview & requirements <span className="text-[var(--accent-text)]">*</span>
                  </label>
                  <textarea
                    id="project-description"
                    rows={6}
                    value={data.description}
                    onChange={(e) => updateField('description', e.target.value)}
                    placeholder="What are you building or modernizing? What workflows or integrations matter most?"
                    aria-invalid={Boolean(errors.description)}
                    aria-describedby={errors.description ? 'err-proj-description' : undefined}
                    className="w-full min-h-[120px] scroll-mt-24 px-4 py-3 bg-[var(--background)] border border-[var(--border)] text-base sm:text-sm text-[var(--foreground)] focus:border-[var(--accent)]"
                  />
                  {errors.description && (
                    <p id="err-proj-description" role="alert" className="text-xs text-[var(--accent-text)] mt-1.5">
                      {errors.description}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="project-goals"
                    className="block type-tech text-[var(--foreground)] mb-2"
                  >
                    Key business objectives (optional)
                  </label>
                  <textarea
                    id="project-goals"
                    rows={3}
                    value={data.goals}
                    onChange={(e) => updateField('goals', e.target.value)}
                    placeholder="e.g. Consolidate three regional branches, launch mobile ordering, or strengthen security controls"
                    aria-invalid={Boolean(errors.goals)}
                    aria-describedby={errors.goals ? 'err-proj-goals' : undefined}
                    className="w-full min-h-[88px] scroll-mt-24 px-4 py-3 bg-[var(--background)] border border-[var(--border)] text-base sm:text-sm text-[var(--foreground)] focus:border-[var(--accent)]"
                  />
                  {errors.goals && (
                    <p id="err-proj-goals" role="alert" className="text-xs text-[var(--accent-text)] mt-1.5">
                      {errors.goals}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* STEP 3: Budget (USD/ETB) & Timeline */}
            {step === 3 && (
              <div className="space-y-10">
                <div>
                  <h2 className="type-sub">Budget range and target timeline.</h2>
                  <p className="text-base text-[var(--text)] mt-2">
                    Choose your preferred currency or select &ldquo;Let&apos;s discuss&rdquo; if
                    you would like help estimating scope first.
                  </p>
                </div>

                {/* Currency toggle */}
                <div>
                  <div className="type-tech text-[var(--foreground)] mb-3">CURRENCY</div>
                  <div role="group" aria-label="Budget currency" className="inline-flex border border-[var(--border)]">
                    {(['USD', 'ETB'] as CurrencyCode[]).map((curr) => (
                      <button
                        key={curr}
                        type="button"
                        aria-pressed={data.currency === curr}
                        onClick={() => switchCurrency(curr)}
                        className={`min-h-[44px] px-5 sm:px-6 py-2.5 text-sm font-medium transition-colors ${
                          data.currency === curr
                            ? 'bg-[var(--foreground)] text-[var(--background)]'
                            : 'text-[var(--text)] hover:text-[var(--foreground)]'
                        }`}
                      >
                        {curr === 'USD' ? 'USD ($)' : 'ETB (Birr)'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Budget ranges */}
                <div>
                  <div className="type-tech text-[var(--foreground)] mb-3">
                    ESTIMATED BUDGET ({data.currency}) <span className="text-[var(--accent-text)]">*</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {BUDGET_OPTIONS[data.currency].map((option) => {
                      const active = data.budgetRange === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          aria-pressed={active}
                          onClick={() => updateField('budgetRange', option)}
                          className={`min-h-[48px] px-5 py-3.5 border text-left text-sm font-medium transition-colors ${
                            active
                              ? 'border-[var(--accent)] bg-[var(--surface)] text-[var(--foreground)]'
                              : 'border-[var(--border)] text-[var(--text)] hover:border-[var(--foreground)]'
                          }`}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                  {errors.budgetRange && (
                    <p role="alert" className="text-xs text-[var(--accent-text)] mt-2">
                      {errors.budgetRange}
                    </p>
                  )}
                </div>

                {/* Timeline */}
                <div>
                  <div className="type-tech text-[var(--foreground)] mb-3">
                    TARGET TIMELINE <span className="text-[var(--accent-text)]">*</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {TIMELINE_OPTIONS.map((option) => {
                      const active = data.timeline === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          aria-pressed={active}
                          onClick={() => updateField('timeline', option)}
                          className={`min-h-[48px] px-5 py-3.5 border text-left text-sm font-medium transition-colors ${
                            active
                              ? 'border-[var(--accent)] bg-[var(--surface)] text-[var(--foreground)]'
                              : 'border-[var(--border)] text-[var(--text)] hover:border-[var(--foreground)]'
                          }`}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                  {errors.timeline && (
                    <p role="alert" className="text-xs text-[var(--accent-text)] mt-2">
                      {errors.timeline}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* STEP 4: Contact Information */}
            {step === 4 && (
              <div className="space-y-6">
                <div>
                  <h2 className="type-sub">How should our team reach you?</h2>
                  <p className="text-base text-[var(--text)] mt-2">
                    Your contact information is used only to follow up on this inquiry.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label
                      htmlFor="proj-fullName"
                      className="block type-tech text-[var(--foreground)] mb-2"
                    >
                      Full name <span className="text-[var(--accent-text)]">*</span>
                    </label>
                    <input
                      id="proj-fullName"
                      type="text"
                      autoComplete="name"
                      value={data.fullName}
                      onChange={(e) => updateField('fullName', e.target.value)}
                      aria-invalid={Boolean(errors.fullName)}
                      aria-describedby={errors.fullName ? 'err-proj-fullName' : undefined}
                      className="w-full min-h-[48px] scroll-mt-24 px-4 py-3 bg-[var(--background)] border border-[var(--border)] text-base sm:text-sm text-[var(--foreground)] focus:border-[var(--accent)]"
                    />
                    {errors.fullName && (
                      <p id="err-proj-fullName" role="alert" className="text-xs text-[var(--accent-text)] mt-1.5">
                        {errors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="proj-email"
                      className="block type-tech text-[var(--foreground)] mb-2"
                    >
                      Email address <span className="text-[var(--accent-text)]">*</span>
                    </label>
                    <input
                      id="proj-email"
                      type="email"
                      autoComplete="email"
                      inputMode="email"
                      value={data.email}
                      onChange={(e) => updateField('email', e.target.value)}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'err-proj-email' : undefined}
                      className="w-full min-h-[48px] scroll-mt-24 px-4 py-3 bg-[var(--background)] border border-[var(--border)] text-base sm:text-sm text-[var(--foreground)] focus:border-[var(--accent)]"
                    />
                    {errors.email && (
                      <p id="err-proj-email" role="alert" className="text-xs text-[var(--accent-text)] mt-1.5">
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label
                      htmlFor="proj-company"
                      className="block type-tech text-[var(--foreground)] mb-2"
                    >
                      Company / Organization
                    </label>
                    <input
                      id="proj-company"
                      type="text"
                      autoComplete="organization"
                      value={data.company}
                      onChange={(e) => updateField('company', e.target.value)}
                      className="w-full min-h-[48px] scroll-mt-24 px-4 py-3 bg-[var(--background)] border border-[var(--border)] text-base sm:text-sm text-[var(--foreground)] focus:border-[var(--accent)]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="proj-phone"
                      className="block type-tech text-[var(--foreground)] mb-2"
                    >
                      Phone number (optional)
                    </label>
                    <input
                      id="proj-phone"
                      type="tel"
                      autoComplete="tel"
                      inputMode="tel"
                      value={data.phone}
                      onChange={(e) => updateField('phone', e.target.value)}
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={errors.phone ? 'err-proj-phone' : undefined}
                      className="w-full min-h-[48px] scroll-mt-24 px-4 py-3 bg-[var(--background)] border border-[var(--border)] text-base sm:text-sm text-[var(--foreground)] focus:border-[var(--accent)]"
                    />
                    {errors.phone && (
                      <p id="err-proj-phone" role="alert" className="text-xs text-[var(--accent-text)] mt-1.5">
                        {errors.phone}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 5: Review & Submit */}
            {step === 5 && (
              <div className="space-y-8">
                <div>
                  <h2 className="type-sub">Review your project brief.</h2>
                  <p className="text-base text-[var(--text)] mt-2">
                    Confirm the summary below before submitting. You can go back to any
                    previous step without losing your entries.
                  </p>
                </div>

                <dl className="border-t-2 border-t-[var(--accent)] border-b border-b-[var(--border)] divide-y divide-[var(--border)]">
                  <div className="py-5 sm:py-6 grid grid-cols-1 sm:grid-cols-12 gap-2">
                    <dt className="sm:col-span-4 type-tech text-[var(--muted)]">SERVICES</dt>
                    <dd className="sm:col-span-8 text-sm font-medium">
                      {data.services.join(', ')}
                    </dd>
                  </div>
                  <div className="py-5 sm:py-6 grid grid-cols-1 sm:grid-cols-12 gap-2">
                    <dt className="sm:col-span-4 type-tech text-[var(--muted)]">PROJECT</dt>
                    <dd className="sm:col-span-8 space-y-2">
                      <div className="text-sm font-medium">{data.projectTitle}</div>
                      <p className="text-sm text-[var(--text)] whitespace-pre-wrap">
                        {data.description}
                      </p>
                      {data.goals && (
                        <p className="text-xs text-[var(--muted)]">Goals: {data.goals}</p>
                      )}
                    </dd>
                  </div>
                  <div className="py-5 sm:py-6 grid grid-cols-1 sm:grid-cols-12 gap-2">
                    <dt className="sm:col-span-4 type-tech text-[var(--muted)]">
                      BUDGET & TIMELINE
                    </dt>
                    <dd className="sm:col-span-8 text-sm">
                      {data.budgetRange} ({data.currency}) · {data.timeline}
                    </dd>
                  </div>
                  <div className="py-5 sm:py-6 grid grid-cols-1 sm:grid-cols-12 gap-2">
                    <dt className="sm:col-span-4 type-tech text-[var(--muted)]">CONTACT</dt>
                    <dd className="sm:col-span-8 text-sm space-y-1">
                      <div className="font-medium">{data.fullName}</div>
                      <div className="text-[var(--text)]">{data.email}</div>
                      {data.company && <div className="text-[var(--muted)]">{data.company}</div>}
                      {data.phone && <div className="text-[var(--muted)]">{data.phone}</div>}
                    </dd>
                  </div>
                </dl>

                <div>
                  <label className="flex items-start gap-3.5 min-h-[44px] py-1.5 cursor-pointer">
                    <input
                      id="proj-consent"
                      type="checkbox"
                      checked={data.consent}
                      onChange={(e) => updateField('consent', e.target.checked)}
                      aria-invalid={Boolean(errors.consent)}
                      aria-describedby={errors.consent ? 'err-proj-consent' : undefined}
                      className="mt-0.5 w-5 h-5 shrink-0 accent-[var(--accent)]"
                    />
                    <span className="text-sm text-[var(--text)] leading-relaxed">
                      I consent to ErerTech processing this project brief to evaluate and
                      respond to my request in accordance with the{' '}
                      <Link to="/privacy" className="underline hover:text-[var(--accent-text)]">
                        Privacy Policy
                      </Link>
                      .
                    </span>
                  </label>
                  {errors.consent && (
                    <p id="err-proj-consent" role="alert" className="text-xs text-[var(--accent-text)] mt-1.5">
                      {errors.consent}
                    </p>
                  )}
                </div>

                {apiResult && (
                  <div
                    role={apiResult.status === 'delivered' ? 'status' : 'alert'}
                    aria-live="polite"
                    className={`p-6 border bg-[var(--surface)] text-sm flex items-start gap-3 ${
                      apiResult.status === 'delivered'
                        ? 'border-[var(--foreground)]'
                        : 'border-[var(--accent)]'
                    }`}
                  >
                    {apiResult.status === 'delivered' ? (
                      <CheckCircle2 className="w-5 h-5 text-[var(--foreground)] shrink-0 mt-0.5" aria-hidden="true" />
                    ) : apiResult.status === 'not_configured' || apiResult.status === 'duplicate' ? (
                      <Info className="w-5 h-5 text-[var(--accent-text)] shrink-0 mt-0.5" aria-hidden="true" />
                    ) : (
                      <AlertTriangle className="w-5 h-5 text-[var(--accent-text)] shrink-0 mt-0.5" aria-hidden="true" />
                    )}
                    <div>
                      <div className="font-medium text-[var(--foreground)]">
                        {apiResult.status === 'delivered'
                          ? 'Project brief delivered'
                          : apiResult.status === 'not_configured'
                            ? 'Service temporarily unavailable — brief not sent'
                            : apiResult.status === 'duplicate'
                              ? 'Duplicate submission prevented'
                              : apiResult.status === 'rate_limited'
                                ? 'Too many requests'
                                : 'Unable to submit project brief'}
                      </div>
                      <p className="text-[var(--text)] mt-1 leading-relaxed">
                        {apiResult.message}
                      </p>
                      {apiResult.retryAfterSeconds && apiResult.status === 'rate_limited' && (
                        <div className="font-mono-tech text-xs text-[var(--muted)] mt-2">
                          RETRY IN APPROXIMATELY {Math.ceil(apiResult.retryAfterSeconds / 60)} MINUTE(S)
                        </div>
                      )}
                      {apiResult.referenceId && (
                        <div className="font-mono-tech text-xs text-[var(--muted)] mt-2">
                          REFERENCE: {apiResult.referenceId}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Navigation Controls */}
            <div className="mt-12 pt-8 pb-4 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-4">
              {deliveredBrief ? (
                <button
                  type="button"
                  onClick={handleReset}
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 border border-[var(--foreground)] hover:bg-[var(--foreground)] hover:text-[var(--background)] text-sm font-medium transition-colors"
                >
                  <span>Start another project inquiry</span>
                </button>
              ) : (
                <>
                  {step > 1 ? (
                    <button
                      type="button"
                      onClick={handleBack}
                      disabled={submitting}
                      className="min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 border border-[var(--border)] hover:border-[var(--foreground)] disabled:opacity-60 text-sm font-medium transition-colors"
                    >
                      <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                      <span>Back</span>
                    </button>
                  ) : (
                    <div />
                  )}

                  {step < 5 ? (
                    <button
                      type="button"
                      onClick={handleNext}
                      className="min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 bg-[var(--foreground)] text-[var(--background)] hover:bg-[var(--accent)] hover:text-[#101010] text-sm font-medium transition-colors"
                    >
                      <span>Continue</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={submitting}
                      aria-busy={submitting}
                      className="group min-h-[48px] inline-flex items-center justify-center gap-2.5 px-7 py-3 bg-[var(--accent)] text-[#101010] hover:bg-[var(--accent-hover)] disabled:opacity-60 disabled:cursor-not-allowed text-sm font-medium transition-colors"
                    >
                      {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                      <span>{submitting ? 'Submitting brief...' : 'Submit project brief'}</span>
                      {!submitting && <DirectionalArrow direction="up-right" className="w-4 h-4" />}
                    </button>
                  )}
                </>
              )}
            </div>
          </form>
        </div>
      </section>
    </>
  );
}
