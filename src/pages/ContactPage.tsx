import React, { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Info, Loader2 } from 'lucide-react';
import {
  COMPANY_CONFIG,
  getActiveSocialLinks,
  getConfiguredContactChannels,
} from '../config/company';
import { resolvePreselectedService } from '../lib/routing';
import { SERVICE_OPTIONS, validateContactForm } from '../lib/validation';
import type { ContactFormPayload, InquiryApiResponse } from '../types';
import { PageSEO } from '../components/seo/PageSEO';
import {
  ActionLink,
  DirectionalArrow,
  SectionLabel,
} from '../components/ui/EditorialPrimitives';
import { useAddisAbabaTime } from '../hooks/useUtilities';

const INITIAL_FORM: ContactFormPayload = {
  fullName: '',
  email: '',
  company: '',
  phone: '',
  service: '',
  message: '',
  consent: false,
  website: '',
};

const CONTACT_FIELD_IDS: Record<string, string> = {
  fullName: 'contact-fullName',
  email: 'contact-email',
  company: 'contact-company',
  phone: 'contact-phone',
  service: 'contact-service',
  message: 'contact-message',
  consent: 'contact-consent',
};

function createSubmissionId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `cnt-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function ContactPage() {
  const [searchParams] = useSearchParams();
  const serviceParam = searchParams.get('service');
  const preselectedService = resolvePreselectedService(serviceParam);
  const addisTime = useAddisAbabaTime();
  const contactChannels = getConfiguredContactChannels(COMPANY_CONFIG);
  const activeSocials = getActiveSocialLinks(COMPANY_CONFIG);
  const [form, setForm] = useState<ContactFormPayload>(() => ({
    ...INITIAL_FORM,
    service: preselectedService ?? '',
  }));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [apiResult, setApiResult] = useState<InquiryApiResponse | null>(null);

  const inFlightRef = useRef(false);
  const startedAtRef = useRef<number>(Date.now());
  const submissionIdRef = useRef<string>(createSubmissionId());

  useEffect(() => {
    if (preselectedService) {
      setForm((prev) =>
        prev.service ? prev : { ...prev, service: preselectedService },
      );
    }
  }, [preselectedService]);

  const focusFirstInvalidField = (fieldErrors: Record<string, string>) => {
    const firstKey = Object.keys(CONTACT_FIELD_IDS).find((k) => Boolean(fieldErrors[k]));
    if (!firstKey) return;
    const el = document.getElementById(CONTACT_FIELD_IDS[firstKey]);
    el?.focus();
  };

  const updateField = <K extends keyof ContactFormPayload>(
    key: K,
    value: ContactFormPayload[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    // Regenerate idempotency key when user edits content so updated inquiries can be submitted
    submissionIdRef.current = createSubmissionId();
    if (apiResult?.status === 'delivered' || apiResult?.status === 'duplicate') {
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

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (inFlightRef.current) return;

    setApiResult(null);

    const validation = validateContactForm(form);
    if (!validation.valid) {
      setErrors(validation.errors);
      focusFirstInvalidField(validation.errors);
      return;
    }

    inFlightRef.current = true;
    setSubmitting(true);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          startedAt: startedAtRef.current,
          submissionId: submissionIdRef.current,
        }),
      });

      const data = (await response.json().catch(() => null)) as InquiryApiResponse | null;
      if (!data) {
        setApiResult({
          ok: false,
          status: 'error',
          deliveryConfigured: false,
          message: 'Unexpected response from the server. Please try again shortly.',
        });
        return;
      }

      if (data.errors) {
        setErrors(data.errors);
        focusFirstInvalidField(data.errors);
      }

      // Only treat submission as genuinely delivered when HTTP is 2xx and backend confirms delivery
      if (response.ok && data.ok && data.status === 'delivered') {
        setApiResult(data);
        setErrors({});
        setForm({ ...INITIAL_FORM, service: preselectedService ?? '' });
        startedAtRef.current = Date.now();
        submissionIdRef.current = createSubmissionId();
      } else {
        setApiResult({
          ...data,
          ok: false,
          status: data.status === 'delivered' ? 'error' : data.status,
        });
      }
    } catch {
      setApiResult({
        ok: false,
        status: 'error',
        deliveryConfigured: false,
        message: 'Unable to reach the submission server. Please check your connection and try again.',
      });
    } finally {
      inFlightRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <>
      <PageSEO
        title="Contact — ErerTech Addis Ababa"
        description="Get in touch with ErerTech in Addis Ababa, Ethiopia regarding custom software, websites, mobile applications, enterprise systems, or cybersecurity."
        path="/contact"
        jsonLd={[
          {
            '@context': 'https://schema.org',
            '@type': 'ContactPage',
            name: 'Contact ErerTech',
            url: `${COMPANY_CONFIG.website}/contact`,
            description:
              'Contact ErerTech in Addis Ababa, Ethiopia for software engineering, websites, mobile apps, enterprise systems, consulting, and cybersecurity.',
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${COMPANY_CONFIG.website}/` },
              {
                '@type': 'ListItem',
                position: 2,
                name: 'Contact',
                item: `${COMPANY_CONFIG.website}/contact`,
              },
            ],
          },
        ]}
      />

      <section className="border-b border-[var(--border)]">
        <div className="erer-container py-14 sm:py-28">
          <SectionLabel text="CONTACT" showIndicator />
          <h1 className="type-page mt-6 max-w-4xl">
            Let&apos;s start a clear conversation
            <span className="text-[var(--accent)]">.</span>
          </h1>
          <p className="type-body-lg text-[var(--text)] mt-7 max-w-2xl">
            Tell us about your organization, technical goals, or upcoming digital
            initiative. For scoped project briefs with budget and timeline preferences,
            you can also use our guided inquiry builder.
          </p>
        </div>
      </section>

      <section className="erer-section">
        <div className="erer-container grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: Studio Location & Configurable Contact Channels */}
          <div className="lg:col-span-5 space-y-10">
            <div className="border-t border-[var(--border)] pt-6">
              <div className="type-tech text-[var(--muted)]">LOCATION</div>
              <div className="font-display text-2xl sm:text-3xl font-medium mt-3">
                {COMPANY_CONFIG.city}, {COMPANY_CONFIG.country}
              </div>
              <div className="mt-3 font-mono-tech text-xs text-[var(--muted)] space-y-1">
                <div>{COMPANY_CONFIG.coordinates}</div>
                <div>
                  LOCAL TIME ·{' '}
                  <span className="text-[var(--foreground)]">{addisTime} EAT</span> (
                  {COMPANY_CONFIG.utcOffsetLabel})
                </div>
              </div>
            </div>

            <div className="border-t border-[var(--border)] pt-6">
              <div className="type-tech text-[var(--muted)]">DIRECT CHANNELS</div>
              {contactChannels.length > 0 || activeSocials.length > 0 ? (
                <>
                  {contactChannels.length > 0 && (
                    <dl className="mt-4 space-y-3.5 text-sm">
                      {contactChannels.map((channel) => (
                        <div key={channel.key}>
                          <dt className="text-[var(--muted)]">{channel.label}</dt>
                          <dd className="font-medium mt-0.5">
                            {channel.href ? (
                              <a
                                href={channel.href}
                                target={channel.external ? '_blank' : undefined}
                                rel={channel.external ? 'noopener noreferrer' : undefined}
                                className="group editorial-link hover:text-[var(--accent-text)] transition-colors"
                              >
                                <span>{channel.value}</span>
                                {channel.external && (
                                  <DirectionalArrow direction="up-right" className="w-3.5 h-3.5" />
                                )}
                              </a>
                            ) : (
                              <span>{channel.value}</span>
                            )}
                            {channel.secondaryLink && (
                              <div className="mt-1">
                                <a
                                  href={channel.secondaryLink.href}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="group editorial-link text-xs text-[var(--accent-text)]"
                                >
                                  <span>{channel.secondaryLink.label}</span>
                                  <DirectionalArrow direction="up-right" className="w-3.5 h-3.5" />
                                </a>
                              </div>
                            )}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  )}

                  {activeSocials.length > 0 && (
                    <div className="mt-6 pt-5 border-t border-[var(--border)]">
                      <div className="type-tech text-[var(--muted)] mb-3">SOCIAL PROFILES</div>
                      <div className="flex flex-wrap gap-x-5 gap-y-2">
                        {activeSocials.map((social) => (
                          <a
                            key={social.key}
                            href={social.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group editorial-link text-sm text-[var(--foreground)] hover:text-[var(--accent-text)] transition-colors"
                          >
                            <span>{social.label}</span>
                            <DirectionalArrow direction="up-right" className="w-3.5 h-3.5" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <p className="text-sm text-[var(--text)] mt-3 leading-relaxed">
                  Direct email, phone, and street address entries are managed in
                  centralized studio configuration and will appear here once finalized for
                  production launch.
                </p>
              )}
            </div>

            <div className="border-t-2 border-[var(--accent)] pt-6">
              <div className="type-tech text-[var(--accent-text)]">GUIDED PROJECT BRIEF</div>
              <h2 className="font-display text-2xl font-medium tracking-[-0.02em] mt-3">
                Ready to scope a project?
              </h2>
              <p className="text-sm text-[var(--text)] mt-3 leading-relaxed max-w-md">
                Use our five-step project planner to outline services, requirements,
                budget currency (USD or ETB), and target timeline.
              </p>
              <div className="mt-6">
                <ActionLink
                  to={
                    serviceParam
                      ? `/start-project?service=${encodeURIComponent(serviceParam)}`
                      : '/start-project'
                  }
                  variant="text"
                  icon="up-right"
                >
                  Open project inquiry form
                </ActionLink>
              </div>
            </div>
          </div>

          {/* Right Column: Validated Contact Form */}
          <div className="lg:col-span-7">
            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              {/* Honeypot anti-spam field */}
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="contact-website">Leave blank</label>
                <input
                  id="contact-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.website}
                  onChange={(e) => updateField('website', e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label
                    htmlFor="contact-fullName"
                    className="block type-tech text-[var(--foreground)] mb-2"
                  >
                    Full name <span className="text-[var(--accent-text)]">*</span>
                  </label>
                  <input
                    id="contact-fullName"
                    type="text"
                    required
                    autoComplete="name"
                    value={form.fullName}
                    onChange={(e) => updateField('fullName', e.target.value)}
                    aria-invalid={Boolean(errors.fullName)}
                    aria-describedby={errors.fullName ? 'err-fullName' : undefined}
                    className="w-full min-h-[48px] scroll-mt-24 px-4 py-3 bg-[var(--background)] border border-[var(--border)] text-base sm:text-sm text-[var(--foreground)] focus:border-[var(--accent)]"
                  />
                  {errors.fullName && (
                    <p id="err-fullName" role="alert" className="text-xs text-[var(--accent-text)] mt-1.5">
                      {errors.fullName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block type-tech text-[var(--foreground)] mb-2"
                  >
                    Email <span className="text-[var(--accent-text)]">*</span>
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    autoComplete="email"
                    inputMode="email"
                    value={form.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'err-email' : undefined}
                    className="w-full min-h-[48px] scroll-mt-24 px-4 py-3 bg-[var(--background)] border border-[var(--border)] text-base sm:text-sm text-[var(--foreground)] focus:border-[var(--accent)]"
                  />
                  {errors.email && (
                    <p id="err-email" role="alert" className="text-xs text-[var(--accent-text)] mt-1.5">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label
                    htmlFor="contact-company"
                    className="block type-tech text-[var(--foreground)] mb-2"
                  >
                    Company / Organization
                  </label>
                  <input
                    id="contact-company"
                    type="text"
                    autoComplete="organization"
                    value={form.company}
                    onChange={(e) => updateField('company', e.target.value)}
                    className="w-full min-h-[48px] scroll-mt-24 px-4 py-3 bg-[var(--background)] border border-[var(--border)] text-base sm:text-sm text-[var(--foreground)] focus:border-[var(--accent)]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-phone"
                    className="block type-tech text-[var(--foreground)] mb-2"
                  >
                    Phone number
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    autoComplete="tel"
                    inputMode="tel"
                    value={form.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={errors.phone ? 'err-phone' : undefined}
                    className="w-full min-h-[48px] scroll-mt-24 px-4 py-3 bg-[var(--background)] border border-[var(--border)] text-base sm:text-sm text-[var(--foreground)] focus:border-[var(--accent)]"
                  />
                  {errors.phone && (
                    <p id="err-phone" role="alert" className="text-xs text-[var(--accent-text)] mt-1.5">
                      {errors.phone}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-service"
                  className="block type-tech text-[var(--foreground)] mb-2"
                >
                  Service of interest <span className="text-[var(--accent-text)]">*</span>
                </label>
                <select
                  id="contact-service"
                  required
                  value={form.service}
                  onChange={(e) => updateField('service', e.target.value)}
                  aria-invalid={Boolean(errors.service)}
                  aria-describedby={errors.service ? 'err-service' : undefined}
                  className="w-full min-h-[48px] scroll-mt-24 px-4 py-3 bg-[var(--background)] border border-[var(--border)] text-base sm:text-sm text-[var(--foreground)] focus:border-[var(--accent)]"
                >
                  <option value="">Select a discipline</option>
                  {SERVICE_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                  <option value="General Inquiry">General Inquiry</option>
                </select>
                {errors.service && (
                  <p id="err-service" role="alert" className="text-xs text-[var(--accent-text)] mt-1.5">
                    {errors.service}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block type-tech text-[var(--foreground)] mb-2"
                >
                  Message <span className="text-[var(--accent-text)]">*</span>
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  value={form.message}
                  onChange={(e) => updateField('message', e.target.value)}
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? 'err-message' : undefined}
                  placeholder="Share context about your goals, systems, or questions..."
                  className="w-full min-h-[120px] scroll-mt-24 px-4 py-3 bg-[var(--background)] border border-[var(--border)] text-base sm:text-sm text-[var(--foreground)] placeholder:text-[var(--muted)] focus:border-[var(--accent)]"
                />
                {errors.message && (
                  <p id="err-message" role="alert" className="text-xs text-[var(--accent-text)] mt-1.5">
                    {errors.message}
                  </p>
                )}
              </div>

              <div>
                <label className="flex items-start gap-3.5 min-h-[44px] py-1.5 cursor-pointer">
                  <input
                    id="contact-consent"
                    type="checkbox"
                    checked={form.consent}
                    onChange={(e) => updateField('consent', e.target.checked)}
                    aria-invalid={Boolean(errors.consent)}
                    aria-describedby={errors.consent ? 'err-consent' : undefined}
                    className="mt-0.5 w-5 h-5 shrink-0 accent-[var(--accent)]"
                  />
                  <span className="text-sm text-[var(--text)] leading-relaxed">
                    I agree that ErerTech may use the information submitted here to
                    respond to my inquiry in accordance with the{' '}
                    <Link to="/privacy" className="underline hover:text-[var(--accent-text)]">
                      Privacy Policy
                    </Link>
                    .
                  </span>
                </label>
                {errors.consent && (
                  <p id="err-consent" role="alert" className="text-xs text-[var(--accent-text)] mt-1.5">
                    {errors.consent}
                  </p>
                )}
              </div>

              {/* Honest Submission Status Feedback */}
              {apiResult && (
                <div
                  role={apiResult.status === 'delivered' ? 'status' : 'alert'}
                  aria-live="polite"
                  className={`p-5 border text-sm leading-relaxed flex items-start gap-3 ${
                    apiResult.status === 'delivered'
                      ? 'border-[var(--foreground)] bg-[var(--surface)] text-[var(--foreground)]'
                      : apiResult.status === 'not_configured' || apiResult.status === 'duplicate'
                        ? 'border-[var(--accent)] bg-[var(--surface)] text-[var(--foreground)]'
                        : 'border-[var(--accent-text)] bg-[var(--surface)] text-[var(--foreground)]'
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
                    <div className="font-medium">
                      {apiResult.status === 'delivered'
                        ? 'Message delivered'
                        : apiResult.status === 'not_configured'
                          ? 'Service temporarily unavailable — message not sent'
                          : apiResult.status === 'duplicate'
                            ? 'Duplicate submission prevented'
                            : apiResult.status === 'rate_limited'
                              ? 'Too many requests'
                              : 'Unable to send message'}
                    </div>
                    <p className="text-[var(--text)] mt-1">{apiResult.message}</p>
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

              <button
                type="submit"
                disabled={submitting}
                aria-busy={submitting}
                className="group w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2.5 px-7 py-3.5 bg-[var(--accent)] text-[#101010] hover:bg-[var(--accent-hover)] disabled:opacity-60 disabled:cursor-not-allowed text-sm font-medium transition-colors"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                <span>{submitting ? 'Sending message...' : 'Send message'}</span>
                {!submitting && <DirectionalArrow direction="up-right" className="w-4 h-4" />}
              </button>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
