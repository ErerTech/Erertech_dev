import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { COMPANY_CONFIG, normalizeOptionalString } from '../config/company';
import { OPEN_POSITIONS } from '../data/careers';
import { useAddisAbabaTime } from '../hooks/useUtilities';
import { PageSEO } from '../components/seo/PageSEO';
import {
  ActionLink,
  DirectionalArrow,
  SectionLabel,
} from '../components/ui/EditorialPrimitives';
import { NotFoundPage } from './NotFoundPage';

const CRAFT_DISCIPLINES = [
  {
    index: '01',
    title: 'Software & Systems Engineering',
    summary:
      'Engineers who care about domain modeling, clean APIs, resilient databases, and software that remains readable years after launch.',
    practices: [
      'Typed full-stack web, mobile, and backend architecture',
      'Automated testing, clear specs, and thoughtful code review',
      'Pragmatic technology choices shaped by real constraints',
    ],
    linkTo: '/technologies',
    linkLabel: 'Inspect engineering stack',
  },
  {
    index: '02',
    title: 'Product & Interface Design',
    summary:
      'Designers who treat typography, spatial hierarchy, and accessibility as structural engineering rather than surface decoration.',
    practices: [
      'Design systems grounded in contrast, clarity, and grid discipline',
      'Direct collaboration with engineers in code and prototypes',
      'WCAG 2.2 AA accessibility across desktop and mobile flows',
    ],
    linkTo: '/work',
    linkLabel: 'Explore concept studies',
  },
  {
    index: '03',
    title: 'Architecture & Security',
    summary:
      'Specialists who think through threat models, operational continuity, and enterprise integration before production traffic arrives.',
    practices: [
      'Security-by-design reviews and least-privilege access patterns',
      'Cloud deployment, observability, and repeatable delivery',
      'Clear advisory documentation for client leadership teams',
    ],
    linkTo: '/services/cybersecurity',
    linkLabel: 'See security discipline',
  },
];

export function CareersPage() {
  const addisTime = useAddisAbabaTime();
  const publishedRoles = OPEN_POSITIONS.filter((job) => job.published);
  const careersEmail = normalizeOptionalString(COMPANY_CONFIG.contact.careersEmail);

  return (
    <>
      <PageSEO
        title="Careers — ErerTech Studio in Addis Ababa"
        description="Explore engineering craft, studio working culture, and confirmed opportunities at ErerTech in Addis Ababa, Ethiopia."
        path="/careers"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${COMPANY_CONFIG.website}/` },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Careers',
              item: `${COMPANY_CONFIG.website}/careers`,
            },
          ],
        }}
      />

      {/* Editorial Hero */}
      <section className="border-b border-[var(--border)]">
        <div className="erer-container py-20 sm:py-28">
          <SectionLabel text="CAREERS AT ERERTECH" showIndicator />
          <h1 className="type-page mt-6 max-w-4xl">
            Build work you&apos;re proud to sign your name to
            <span className="text-[var(--accent)]">.</span>
          </h1>
          <p className="type-body-lg text-[var(--text)] mt-7 max-w-2xl">
            Our studio in Addis Ababa is built for engineers, designers, and security
            practitioners who value clear thinking, honest engineering trade-offs, and
            calm, focused execution.
          </p>

          {/* Studio Rhythm Metadata Strip */}
          <dl className="mt-14 pt-8 border-t border-[var(--border)] grid grid-cols-2 lg:grid-cols-4 gap-8">
            <div>
              <dt className="type-tech text-[var(--muted)]">STUDIO BASE</dt>
              <dd className="font-display text-lg sm:text-xl font-medium mt-2">
                {COMPANY_CONFIG.city}, {COMPANY_CONFIG.country}
              </dd>
            </div>
            <div>
              <dt className="type-tech text-[var(--muted)]">TIMEZONE</dt>
              <dd className="font-display text-lg sm:text-xl font-medium mt-2">
                {addisTime} EAT ({COMPANY_CONFIG.utcOffsetLabel})
              </dd>
            </div>
            <div>
              <dt className="type-tech text-[var(--muted)]">WORKING STYLE</dt>
              <dd className="font-display text-lg sm:text-xl font-medium mt-2">
                Written clarity &amp; deep focus
              </dd>
            </div>
            <div>
              <dt className="type-tech text-[var(--muted)]">HIRING POLICY</dt>
              <dd className="font-display text-lg sm:text-xl font-medium mt-2">
                Confirmed vacancies only
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Three Craft Pillars — Distinct from StudioPage's 2-column principles */}
      <section className="erer-section border-b border-[var(--border)]">
        <div className="erer-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-14">
            <div className="lg:col-span-6">
              <SectionLabel index="01" text="STUDIO DISCIPLINES" />
              <h2 className="type-section mt-4">Three crafts under one roof.</h2>
            </div>
            <div className="lg:col-span-5 lg:col-start-8 flex items-end">
              <p className="type-body-lg text-[var(--text)]">
                Small, cross-functional teams allow direct ownership from architectural
                planning through production delivery.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 lg:gap-12 border-t border-[var(--border)] pt-12">
            {CRAFT_DISCIPLINES.map((discipline) => (
              <article
                key={discipline.index}
                className="flex flex-col justify-between pb-10 border-b border-[var(--border)]"
              >
                <div>
                  <div className="font-mono-tech text-xs text-[var(--accent-text)] tracking-widest">
                    {discipline.index}
                  </div>
                  <h3 className="font-display text-2xl sm:text-3xl font-medium tracking-[-0.02em] mt-4">
                    {discipline.title}
                  </h3>
                  <p className="text-base text-[var(--text)] mt-4 leading-relaxed">
                    {discipline.summary}
                  </p>

                  <ul className="mt-6 pt-6 border-t border-[var(--border)] space-y-3">
                    {discipline.practices.map((practice) => (
                      <li
                        key={practice}
                        className="text-sm text-[var(--text)] flex items-baseline gap-3 leading-relaxed"
                      >
                        <span className="font-mono-tech text-xs text-[var(--accent-text)]">
                          —
                        </span>
                        <span>{practice}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8">
                  <Link
                    to={discipline.linkTo}
                    className="group editorial-link text-sm font-medium text-[var(--foreground)] hover:text-[var(--accent-text)] transition-colors"
                  >
                    <span>{discipline.linkLabel}</span>
                    <DirectionalArrow direction="up-right" className="w-4 h-4" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Open Positions */}
      <section className="erer-section">
        <div className="erer-container">
          <SectionLabel index="02" text="OPEN POSITIONS" />
          <h2 className="type-section mt-4 mb-12">Current opportunities.</h2>

          {publishedRoles.length === 0 ? (
            <div className="border-t-2 border-t-[var(--accent)] border-b border-b-[var(--border)] py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
              <div className="lg:col-span-8">
                <div className="type-tech text-[var(--accent-text)]">NO CONFIRMED VACANCIES</div>
                <h3 className="font-display text-2xl sm:text-4xl font-medium tracking-[-0.025em] mt-4">
                  We don&apos;t have published openings at the moment.
                </h3>
                <p className="type-body-lg text-[var(--text)] mt-4 max-w-2xl">
                  We only list confirmed roles when active hiring is open—never speculative
                  or placeholder postings. If you are a software engineer, product designer,
                  or security specialist interested in future collaborations in Addis Ababa
                  or remotely, feel free to introduce yourself via our contact page.
                </p>
              </div>
              <div className="lg:col-span-4 lg:text-right flex flex-col lg:items-end gap-3">
                <ActionLink to="/contact" variant="primary" icon="up-right">
                  Send a general introduction
                </ActionLink>
                {careersEmail && (
                  <a
                    href={`mailto:${careersEmail}`}
                    className="editorial-link text-xs font-mono-tech text-[var(--muted)] hover:text-[var(--accent-text)] transition-colors"
                  >
                    {careersEmail}
                  </a>
                )}
              </div>
            </div>
          ) : (
            <div className="border-t border-[var(--border)] divide-y divide-[var(--border)]">
              {publishedRoles.map((role) => (
                <Link
                  key={role.slug}
                  to={`/careers/${role.slug}`}
                  className="group editorial-row py-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:text-[var(--accent-text)] transition-colors"
                >
                  <div>
                    <div className="type-tech text-[var(--muted)]">
                      {role.department} · {role.location} · {role.type}
                    </div>
                    <h3 className="font-display text-2xl sm:text-3xl font-medium mt-2">
                      {role.title}
                    </h3>
                  </div>
                  <DirectionalArrow direction="up-right" className="w-5 h-5 shrink-0" />
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

export function JobDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const job = OPEN_POSITIONS.find((j) => j.published && j.slug === slug);

  if (!job) {
    return <NotFoundPage />;
  }

  return (
    <>
      <PageSEO
        title={`${job.title} — Careers at ErerTech`}
        description={job.summary}
        path={`/careers/${job.slug}`}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${COMPANY_CONFIG.website}/` },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Careers',
              item: `${COMPANY_CONFIG.website}/careers`,
            },
            {
              '@type': 'ListItem',
              position: 3,
              name: job.title,
              item: `${COMPANY_CONFIG.website}/careers/${job.slug}`,
            },
          ],
        }}
      />
      <section className="erer-section">
        <div className="erer-container max-w-4xl">
          <Link
            to="/careers"
            className="inline-flex items-center gap-2 type-tech text-[var(--muted)] hover:text-[var(--foreground)] mb-10"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>BACK TO CAREERS</span>
          </Link>
          <div className="type-tech text-[var(--accent-text)]">
            {job.department} · {job.location} · {job.type}
          </div>
          <h1 className="type-page mt-4">{job.title}</h1>
          <p className="type-body-lg text-[var(--text)] mt-6">{job.summary}</p>
          <div className="mt-12 space-y-10">
            <div>
              <h2 className="type-sub">Responsibilities</h2>
              <ul className="mt-4 space-y-3 text-base text-[var(--text)]">
                {job.responsibilities.map((r) => (
                  <li key={r}>— {r}</li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="type-sub">Qualifications</h2>
              <ul className="mt-4 space-y-3 text-base text-[var(--text)]">
                {job.qualifications.map((q) => (
                  <li key={q}>— {q}</li>
                ))}
              </ul>
            </div>
            <div className="flex flex-wrap items-center gap-6">
              <ActionLink to="/contact" variant="primary" icon="up-right">
                Apply via contact page
              </ActionLink>
              {normalizeOptionalString(COMPANY_CONFIG.contact.careersEmail) && (
                <a
                  href={`mailto:${normalizeOptionalString(COMPANY_CONFIG.contact.careersEmail)}`}
                  className="editorial-link text-sm text-[var(--foreground)] hover:text-[var(--accent-text)] transition-colors"
                >
                  {normalizeOptionalString(COMPANY_CONFIG.contact.careersEmail)}
                </a>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
