import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { COMPANY_CONFIG } from '../config/company';
import { ARTICLES, getArticleBySlug } from '../data/articles';
import { ArticleCoverGraphic } from '../components/graphics/TechnicalIllustrations';
import { PageSEO } from '../components/seo/PageSEO';
import {
  ActionLink,
  DirectionalArrow,
  SectionLabel,
} from '../components/ui/EditorialPrimitives';
import { NotFoundPage } from './NotFoundPage';

export function ArticleDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const article = slug ? getArticleBySlug(slug) : undefined;

  if (!article) {
    return <NotFoundPage />;
  }

  const otherArticles = ARTICLES.filter((a) => a.slug !== article.slug);

  return (
    <>
      <PageSEO
        title={`${article.title} — ErerTech Insights`}
        description={article.summary}
        path={`/insights/${article.slug}`}
        ogType="article"
        jsonLd={[
          {
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: article.title,
            description: article.summary,
            articleSection: article.category,
            author: {
              '@type': 'Organization',
              name: COMPANY_CONFIG.name,
              url: COMPANY_CONFIG.website,
            },
            publisher: {
              '@type': 'Organization',
              name: COMPANY_CONFIG.name,
              url: COMPANY_CONFIG.website,
            },
            mainEntityOfPage: `${COMPANY_CONFIG.website}/insights/${article.slug}`,
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${COMPANY_CONFIG.website}/` },
              {
                '@type': 'ListItem',
                position: 2,
                name: 'Insights',
                item: `${COMPANY_CONFIG.website}/insights`,
              },
              {
                '@type': 'ListItem',
                position: 3,
                name: article.title,
                item: `${COMPANY_CONFIG.website}/insights/${article.slug}`,
              },
            ],
          },
        ]}
      />

      <article>
        <header className="border-b border-[var(--border)]">
          <div className="erer-container py-16 sm:py-24">
            <Link
              to="/insights"
              className="inline-flex items-center gap-2 type-tech text-[var(--muted)] hover:text-[var(--foreground)] transition-colors mb-10"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>ALL INSIGHTS</span>
            </Link>

            <div className="max-w-4xl">
              <div className="flex flex-wrap items-center gap-3 type-tech text-[var(--muted)]">
                <span className="text-[var(--accent-text)]">{article.category}</span>
                <span aria-hidden="true">·</span>
                <span>{article.readingTime}</span>
                <span aria-hidden="true">·</span>
                <span>ERERTECH STUDIO</span>
              </div>

              <h1 className="type-page mt-5">{article.title}</h1>
              <p className="type-body-lg text-[var(--text)] mt-7 max-w-2xl">
                {article.summary}
              </p>
            </div>

            <div className="mt-12 max-w-5xl">
              <ArticleCoverGraphic variant={article.coverVariant} className="w-full" ratio="16 / 8" />
            </div>
          </div>
        </header>

        <div className="erer-container py-16 sm:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Key takeaways sidebar */}
            <aside className="lg:col-span-4 lg:order-2 lg:border-l lg:border-[var(--border)] lg:pl-10">
              <div className="lg:sticky lg:top-28 border-t-2 border-[var(--accent)] pt-6">
                <SectionLabel text="KEY TAKEAWAYS" />
                <ul className="mt-6 space-y-5">
                  {article.keyTakeaways.map((point, idx) => (
                    <li key={point} className="flex items-baseline gap-3 text-sm text-[var(--text)] leading-relaxed">
                      <span className="font-mono-tech text-xs text-[var(--accent-text)] shrink-0">
                        0{idx + 1}
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-8 pt-6 border-t border-[var(--border)]">
                  <ActionLink to="/start-project" variant="primary" icon="up-right" className="w-full">
                    Discuss your architecture
                  </ActionLink>
                </div>
              </div>
            </aside>

            {/* Long-form prose */}
            <div className="lg:col-span-7 lg:order-1 space-y-12">
              {article.sections.map((section) => (
                <section key={section.heading}>
                  <h2 className="font-display text-2xl sm:text-3xl font-medium tracking-[-0.02em]">
                    {section.heading}
                  </h2>
                  <div className="mt-5 space-y-5">
                    {section.paragraphs.map((para) => (
                      <p key={para} className="type-body-lg text-[var(--text)] leading-relaxed">
                        {para}
                      </p>
                    ))}
                  </div>
                  {section.bullets && (
                    <ul className="mt-6 space-y-3 border-t border-b border-[var(--border)] py-6">
                      {section.bullets.map((bullet) => (
                        <li
                          key={bullet}
                          className="flex items-baseline gap-3 text-base text-[var(--text)] leading-relaxed"
                        >
                          <span className="w-1.5 h-1.5 bg-[var(--accent)] shrink-0 mt-2.5" />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}
            </div>
          </div>
        </div>
      </article>

      {/* Continue reading */}
      <section className="border-t border-[var(--border)] py-16 sm:py-24">
        <div className="erer-container">
          <SectionLabel text="CONTINUE READING" />
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10 border-t border-[var(--border)] pt-10">
            {otherArticles.map((other) => (
              <Link
                key={other.slug}
                to={`/insights/${other.slug}`}
                className="group editorial-row pb-8 border-b border-[var(--border)] flex flex-col justify-between"
              >
                <div className="type-tech text-[var(--muted)]">
                  <span className="text-[var(--accent-text)]">{other.category}</span>
                  <span className="mx-2" aria-hidden="true">·</span>
                  <span>{other.readingTime}</span>
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-medium tracking-[-0.02em] mt-4 group-hover:text-[var(--accent-text)] transition-colors">
                  {other.title}
                </h3>
                <div className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-[var(--foreground)] group-hover:text-[var(--accent-text)] transition-colors">
                  <span>Read article</span>
                  <DirectionalArrow direction="up-right" className="w-4 h-4" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
