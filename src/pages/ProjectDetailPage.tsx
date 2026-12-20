import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { COMPANY_CONFIG } from '../config/company';
import { PROJECTS } from '../data/projects';
import { getPublishedProjects } from '../lib/filters';
import { ProjectVisualStudy } from '../components/graphics/TechnicalIllustrations';
import { PageSEO } from '../components/seo/PageSEO';
import {
  ActionLink,
  DirectionalArrow,
  SectionLabel,
} from '../components/ui/EditorialPrimitives';
import { NotFoundPage } from './NotFoundPage';

export function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const published = getPublishedProjects(PROJECTS);
  const projectIndex = published.findIndex((p) => p.slug === slug);
  const project = projectIndex >= 0 ? published[projectIndex] : undefined;

  if (!project) {
    return <NotFoundPage />;
  }

  const nextProject = published[(projectIndex + 1) % published.length];

  return (
    <>
      <PageSEO
        title={`${project.title} — ErerTech Work`}
        description={project.description}
        path={`/work/${project.slug}`}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${COMPANY_CONFIG.website}/` },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Work',
              item: `${COMPANY_CONFIG.website}/work`,
            },
            {
              '@type': 'ListItem',
              position: 3,
              name: project.title,
              item: `${COMPANY_CONFIG.website}/work/${project.slug}`,
            },
          ],
        }}
      />

      <section className="border-b border-[var(--border)]">
        <div className="erer-container py-16 sm:py-24">
          <Link
            to="/work"
            className="inline-flex items-center gap-2 type-tech text-[var(--muted)] hover:text-[var(--foreground)] transition-colors mb-10"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>BACK TO WORK</span>
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8">
              <div className="flex flex-wrap items-center gap-3 type-tech text-[var(--muted)]">
                <span className="text-[var(--accent-text)]">
                  {project.isConcept ? 'CONCEPT PROJECT' : project.year}
                </span>
                <span aria-hidden="true">/</span>
                <span>{project.category}</span>
              </div>
              <h1 className="type-page mt-5">{project.title}</h1>
            </div>
            <div className="lg:col-span-4">
              <p className="text-base text-[var(--text)] leading-relaxed">
                {project.description}
              </p>
            </div>
          </div>

          {project.isConcept && (
            <div className="mt-10 border-t border-b border-[var(--border)] py-4 flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-6 text-sm text-[var(--text)]">
              <span className="type-tech text-[var(--accent-text)] shrink-0">CONCEPT NOTE</span>
              <span>
                This study illustrates ErerTech&apos;s product design and architectural methodology
                and does not represent a claimed commercial client deployment.
              </span>
            </div>
          )}

          <div className="mt-10">
            <ProjectVisualStudy
              visualType={project.visualType}
              className="min-h-[360px] sm:min-h-[480px]"
            />
          </div>
        </div>
      </section>

      <section className="erer-section border-b border-[var(--border)]">
        <div className="erer-container grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7 space-y-12">
            <div>
              <SectionLabel index="01" text="THE CHALLENGE" />
              <h2 className="type-sub mt-4">Problem framing</h2>
              <p className="type-body-lg text-[var(--text)] mt-4 leading-relaxed">
                {project.challenge}
              </p>
            </div>

            <div className="pt-8 border-t border-[var(--border)]">
              <SectionLabel index="02" text="ARCHITECTURAL SOLUTION" />
              <h2 className="type-sub mt-4">System design</h2>
              <p className="type-body-lg text-[var(--text)] mt-4 leading-relaxed">
                {project.solution}
              </p>
            </div>

            <div className="pt-8 border-t border-[var(--border)]">
              <SectionLabel index="03" text="STUDY OUTCOMES" />
              <ul className="mt-5 space-y-3">
                {project.results.map((item) => (
                  <li key={item} className="flex items-baseline gap-3 text-base text-[var(--text)]">
                    <span className="w-1.5 h-1.5 bg-[var(--accent)] shrink-0 mt-2.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <aside className="lg:col-span-4 lg:col-start-9 lg:border-l lg:border-[var(--border)] lg:pl-10 space-y-10">
            <div className="border-t-2 border-[var(--accent)] pt-6 space-y-6">
              <div>
                <div className="type-tech text-[var(--muted)]">CLASSIFICATION</div>
                <div className="text-sm font-medium mt-1.5">
                  {project.isConcept ? 'Concept Project' : 'Client Engagement'}
                </div>
              </div>
              <div className="pt-5 border-t border-[var(--border)]">
                <div className="type-tech text-[var(--muted)]">DISCIPLINE</div>
                <div className="text-sm font-medium mt-1.5">{project.category}</div>
              </div>
              <div className="pt-5 border-t border-[var(--border)]">
                <div className="type-tech text-[var(--muted)]">SCOPE</div>
                <div className="text-sm text-[var(--text)] mt-1.5">{project.scopeSummary}</div>
              </div>
              <div className="pt-5 border-t border-[var(--border)]">
                <div className="type-tech text-[var(--muted)]">REPRESENTATIVE STACK</div>
                <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs font-mono-tech text-[var(--foreground)]">
                  {project.technologies.map((t, i) => (
                    <span key={t}>
                      {t}
                      {i < project.technologies.length - 1 ? ' ·' : ''}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-8 border-t border-[var(--border)]">
              <div className="font-display text-2xl font-medium tracking-[-0.02em]">
                Planning a similar system?
              </div>
              <p className="text-sm text-[var(--text)] mt-3 leading-relaxed">
                Share your requirements and explore how ErerTech would architect a solution
                tailored to your organization.
              </p>
              <div className="mt-6">
                <ActionLink to="/start-project" variant="primary" icon="up-right" className="w-full">
                  Start a project
                </ActionLink>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {nextProject && nextProject.slug !== project.slug && (
        <section className="py-16 sm:py-20">
          <div className="erer-container flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <div className="type-tech text-[var(--muted)]">NEXT STUDY</div>
              <Link
                to={`/work/${nextProject.slug}`}
                className="group font-display text-3xl sm:text-4xl font-medium hover:text-[var(--accent-text)] transition-colors inline-flex items-center gap-3 mt-2"
              >
                <span>{nextProject.title}</span>
                <DirectionalArrow direction="up-right" className="w-6 h-6" />
              </Link>
            </div>
            <ActionLink to="/work" variant="secondary" icon="up-right">
              All work
            </ActionLink>
          </div>
        </section>
      )}
    </>
  );
}
