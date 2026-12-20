import { Link } from 'react-router-dom';
import { COMPANY_CONFIG, normalizeOptionalString } from '../config/company';
import { PageSEO } from '../components/seo/PageSEO';
import { DirectionalArrow, SectionLabel } from '../components/ui/EditorialPrimitives';

const PRIVACY_SECTIONS = [
  {
    id: 'privacy-overview',
    number: '01',
    title: 'Overview',
    body: `This Privacy Policy outlines how ${COMPANY_CONFIG.name} (${COMPANY_CONFIG.domain}), based in ${COMPANY_CONFIG.city}, ${COMPANY_CONFIG.country}, handles information submitted through our website.`,
  },
  {
    id: 'privacy-voluntary-info',
    number: '02',
    title: 'Information You Voluntarily Provide',
    body: 'When you use our Contact or Start a Project forms, we collect only the fields you explicitly submit: full name, email address, company name, optional phone number, selected services, project details, budget range, timeline, and consent confirmation.',
  },
  {
    id: 'privacy-storage',
    number: '03',
    title: 'Browser Storage',
    body: 'Our website uses browser local storage strictly to remember an explicit theme selection (Light or Dark) if you override your operating system default. Selecting System removes that stored preference. We do not store sensitive personal data in browser storage.',
  },
  {
    id: 'privacy-usage',
    number: '04',
    title: 'How Information Is Used',
    body: 'Submitted inquiry details are processed server-side solely to evaluate your request, prevent automated spam via rate limiting, and communicate with you regarding your inquiry once production delivery channels are configured.',
  },
  {
    id: 'privacy-security',
    number: '05',
    title: 'Security & Data Retention',
    body: 'We apply input validation, request limits, and encrypted transport (HTTPS) to protect submissions. Retention periods, deletion request procedures, and applicable Ethiopian and international data-protection disclosures should be finalized during legal review.',
  },
];

const TERMS_SECTIONS = [
  {
    id: 'terms-use',
    number: '01',
    title: 'Use of Website',
    body: `By accessing ${COMPANY_CONFIG.domain}, you agree to use this website solely for lawful informational and business inquiry purposes and not to disrupt, scrape abusively, or attempt unauthorized access to server endpoints.`,
  },
  {
    id: 'terms-ip',
    number: '02',
    title: 'Intellectual Property',
    body: `The ErerTech name, twin-peak mountain symbol, visual compositions, written insights, and site source materials remain the intellectual property of ${COMPANY_CONFIG.name} unless otherwise stated.`,
  },
  {
    id: 'terms-informational',
    number: '03',
    title: 'Concept Studies & Informational Content',
    body: `Concept projects, technical articles, and service descriptions on this site are provided for general informational purposes and do not create a binding service contract. Project engagements are governed exclusively by written agreements executed between ${COMPANY_CONFIG.name} and the client.`,
  },
  {
    id: 'terms-jurisdiction',
    number: '04',
    title: 'Governing Jurisdiction',
    body: `Applicable governing law and dispute resolution clauses for ${COMPANY_CONFIG.country} should be confirmed with legal counsel prior to publication.`,
  },
];

export function PrivacyPage() {
  const businessRegistration = normalizeOptionalString(COMPANY_CONFIG.legal.businessRegistration);
  const mainEmail = normalizeOptionalString(COMPANY_CONFIG.contact.mainEmail);
  const securityContact = normalizeOptionalString(COMPANY_CONFIG.contact.securityContact);

  return (
    <>
      <PageSEO
        title="Privacy Policy (Draft) — ErerTech"
        description="Draft privacy policy describing how the ErerTech website handles theme preferences and contact/project inquiry submissions."
        path="/privacy"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${COMPANY_CONFIG.website}/` },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Privacy Policy',
              item: `${COMPANY_CONFIG.website}/privacy`,
            },
          ],
        }}
      />

      <section className="border-b border-[var(--border)]">
        <div className="erer-container py-16 sm:py-24">
          <SectionLabel text="LEGAL / DRAFT FOR REVIEW" showIndicator />
          <h1 className="type-page mt-5 max-w-4xl">
            Privacy Policy<span className="text-[var(--accent)]">.</span>
          </h1>
        </div>
      </section>

      <section className="erer-section">
        <div className="erer-container grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Sticky Document Index */}
          <aside className="lg:col-span-4 lg:sticky lg:top-28 space-y-8">
            <div className="border-t-2 border-[var(--accent)] pt-5">
              <div className="type-tech text-[var(--muted)]">DOCUMENT STATUS</div>
              <div className="font-display text-xl font-medium mt-2">
                Structured Draft — Pending Legal Sign-Off
              </div>
              <div className="font-mono-tech text-xs text-[var(--muted)] mt-2">
                {COMPANY_CONFIG.city}, {COMPANY_CONFIG.country}
              </div>
              {businessRegistration && (
                <div className="font-mono-tech text-xs text-[var(--muted)] mt-1">
                  REG: {businessRegistration}
                </div>
              )}
              {(mainEmail || securityContact) && (
                <div className="mt-3 space-y-1 text-xs text-[var(--text)]">
                  {mainEmail && (
                    <div>
                      Contact:{' '}
                      <a href={`mailto:${mainEmail}`} className="underline hover:text-[var(--accent-text)]">
                        {mainEmail}
                      </a>
                    </div>
                  )}
                  {securityContact && (
                    <div>
                      Security:{' '}
                      <a
                        href={securityContact.includes('@') ? `mailto:${securityContact}` : securityContact}
                        className="underline hover:text-[var(--accent-text)]"
                      >
                        {securityContact}
                      </a>
                    </div>
                  )}
                </div>
              )}
            </div>

            <nav aria-label="Privacy policy sections" className="border-t border-[var(--border)] pt-6">
              <div className="type-tech text-[var(--muted)] mb-4">CLAUSES</div>
              <ol className="space-y-3">
                {PRIVACY_SECTIONS.map((clause) => (
                  <li key={clause.id}>
                    <a
                      href={`#${clause.id}`}
                      className="editorial-link text-sm text-[var(--text)] hover:text-[var(--foreground)] transition-colors"
                    >
                      <span className="font-mono-tech text-xs text-[var(--accent-text)] mr-2">
                        {clause.number}
                      </span>
                      <span>{clause.title}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>

            <div className="border-t border-[var(--border)] pt-6">
              <Link
                to="/terms"
                className="group editorial-link text-sm font-medium text-[var(--foreground)] hover:text-[var(--accent-text)] transition-colors"
              >
                <span>Read Terms of Use</span>
                <DirectionalArrow direction="up-right" className="w-4 h-4" />
              </Link>
            </div>
          </aside>

          {/* Right Clause Content */}
          <div className="lg:col-span-8">
            <div className="border-l-2 border-[var(--accent)] pl-6 py-2 text-sm text-[var(--text)] leading-relaxed">
              <strong className="font-medium text-[var(--foreground)]">Draft notice:</strong> This
              document is a structured draft aligned with the website&apos;s current technical
              behavior. It requires review and approval by ErerTech leadership and qualified legal
              counsel prior to production publication.
            </div>

            <div className="mt-12 border-t border-[var(--border)] divide-y divide-[var(--border)]">
              {PRIVACY_SECTIONS.map((clause) => (
                <section
                  key={clause.id}
                  id={clause.id}
                  className="scroll-mt-28 py-9 first:pt-8"
                >
                  <div className="font-mono-tech text-xs text-[var(--accent-text)]">
                    CLAUSE {clause.number}
                  </div>
                  <h2 className="font-display text-2xl sm:text-3xl font-medium text-[var(--foreground)] mt-2 tracking-[-0.02em]">
                    {clause.title}
                  </h2>
                  <p className="type-body-lg text-[var(--text)] mt-4 leading-relaxed max-w-3xl">
                    {clause.body}
                  </p>
                </section>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export function TermsPage() {
  const businessRegistration = normalizeOptionalString(COMPANY_CONFIG.legal.businessRegistration);

  return (
    <>
      <PageSEO
        title="Terms of Use (Draft) — ErerTech"
        description="Draft terms of use for the official ErerTech website."
        path="/terms"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${COMPANY_CONFIG.website}/` },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Terms of Use',
              item: `${COMPANY_CONFIG.website}/terms`,
            },
          ],
        }}
      />

      <section className="border-b border-[var(--border)]">
        <div className="erer-container py-16 sm:py-24">
          <SectionLabel text="LEGAL / DRAFT FOR REVIEW" showIndicator />
          <h1 className="type-page mt-5 max-w-4xl">
            Terms of Use<span className="text-[var(--accent)]">.</span>
          </h1>
        </div>
      </section>

      <section className="erer-section">
        <div className="erer-container grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Sticky Document Index */}
          <aside className="lg:col-span-4 lg:sticky lg:top-28 space-y-8">
            <div className="border-t-2 border-[var(--accent)] pt-5">
              <div className="type-tech text-[var(--muted)]">DOCUMENT STATUS</div>
              <div className="font-display text-xl font-medium mt-2">
                Structured Draft — Pending Legal Sign-Off
              </div>
              <div className="font-mono-tech text-xs text-[var(--muted)] mt-2">
                {COMPANY_CONFIG.city}, {COMPANY_CONFIG.country}
              </div>
              {businessRegistration && (
                <div className="font-mono-tech text-xs text-[var(--muted)] mt-1">
                  REG: {businessRegistration}
                </div>
              )}
            </div>

            <nav aria-label="Terms of use sections" className="border-t border-[var(--border)] pt-6">
              <div className="type-tech text-[var(--muted)] mb-4">CLAUSES</div>
              <ol className="space-y-3">
                {TERMS_SECTIONS.map((clause) => (
                  <li key={clause.id}>
                    <a
                      href={`#${clause.id}`}
                      className="editorial-link text-sm text-[var(--text)] hover:text-[var(--foreground)] transition-colors"
                    >
                      <span className="font-mono-tech text-xs text-[var(--accent-text)] mr-2">
                        {clause.number}
                      </span>
                      <span>{clause.title}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>

            <div className="border-t border-[var(--border)] pt-6">
              <Link
                to="/privacy"
                className="group editorial-link text-sm font-medium text-[var(--foreground)] hover:text-[var(--accent-text)] transition-colors"
              >
                <span>Read Privacy Policy</span>
                <DirectionalArrow direction="up-right" className="w-4 h-4" />
              </Link>
            </div>
          </aside>

          {/* Right Clause Content */}
          <div className="lg:col-span-8">
            <div className="border-l-2 border-[var(--accent)] pl-6 py-2 text-sm text-[var(--text)] leading-relaxed">
              <strong className="font-medium text-[var(--foreground)]">Draft notice:</strong> These
              Terms of Use are a structured draft prepared for ErerTech owner and legal counsel
              review and do not constitute finalized legal advice.
            </div>

            <div className="mt-12 border-t border-[var(--border)] divide-y divide-[var(--border)]">
              {TERMS_SECTIONS.map((clause) => (
                <section
                  key={clause.id}
                  id={clause.id}
                  className="scroll-mt-28 py-9 first:pt-8"
                >
                  <div className="font-mono-tech text-xs text-[var(--accent-text)]">
                    CLAUSE {clause.number}
                  </div>
                  <h2 className="font-display text-2xl sm:text-3xl font-medium text-[var(--foreground)] mt-2 tracking-[-0.02em]">
                    {clause.title}
                  </h2>
                  <p className="type-body-lg text-[var(--text)] mt-4 leading-relaxed max-w-3xl">
                    {clause.body}
                  </p>
                </section>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
