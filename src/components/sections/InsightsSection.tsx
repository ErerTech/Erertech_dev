import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { ARTICLES } from '../../data/articles';
import { ArticleCoverGraphic } from '../graphics/TechnicalIllustrations';
import { ActionLink, SectionLabel } from '../ui/EditorialPrimitives';

export function InsightsSection() {
  const [leadArticle, ...secondaryArticles] = ARTICLES;

  return (
    <section
      aria-labelledby="insights-heading"
      className="erer-section border-b border-[var(--border)]"
    >
      <div className="erer-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-16 sm:mb-24">
          <div className="lg:col-span-8">
            <SectionLabel index="08" text="INSIGHTS" showIndicator />
            <h2 id="insights-heading" className="type-section mt-5">
              What we&apos;re thinking<span className="text-[var(--accent)]">.</span>
            </h2>
          </div>
          <div className="lg:col-span-4 lg:text-right">
            <ActionLink to="/insights" variant="text" icon="up-right">
              Explore all insights
            </ActionLink>
          </div>
        </div>

        {/* Asymmetric editorial journal spread */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
          {/* Left 6 cols: Lead editorial essay */}
          {leadArticle && (
            <article className="lg:col-span-6 group">
              <Link to={`/insights/${leadArticle.slug}`} className="block">
                <div className="transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-1">
                  <ArticleCoverGraphic variant={leadArticle.coverVariant} />
                </div>
              </Link>

              <div className="mt-7 flex items-center gap-3 type-tech text-[var(--muted)]">
                <span className="text-[var(--accent-text)]">{leadArticle.category}</span>
                <span aria-hidden="true">·</span>
                <span>{leadArticle.readingTime}</span>
              </div>

              <h3 className="font-display text-2xl sm:text-4xl font-medium tracking-[-0.03em] mt-3.5 leading-[1.08]">
                <Link
                  to={`/insights/${leadArticle.slug}`}
                  className="hover:text-[var(--accent-text)] transition-colors"
                >
                  {leadArticle.title}
                </Link>
              </h3>

              <p className="type-body-lg text-[var(--text)] mt-4 max-w-xl">
                {leadArticle.summary}
              </p>

              <div className="mt-7">
                <Link
                  to={`/insights/${leadArticle.slug}`}
                  className="editorial-link text-sm font-medium text-[var(--foreground)] hover:text-[var(--accent-text)]"
                >
                  <span>Read article</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </article>
          )}

          {/* Right 6 cols: Ruled stacked editorial entries */}
          <div className="lg:col-span-6 lg:border-l lg:border-[var(--border)] lg:pl-12 divide-y divide-[var(--border)] border-t lg:border-t-0 border-[var(--border)]">
            {secondaryArticles.map((article, idx) => (
              <article
                key={article.slug}
                className={`group grid grid-cols-1 sm:grid-cols-12 gap-6 items-start ${
                  idx === 0 ? 'pt-8 lg:pt-0 pb-10' : 'pt-10 pb-2'
                }`}
              >
                <Link
                  to={`/insights/${article.slug}`}
                  className="sm:col-span-5 block"
                >
                  <div className="transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-0.5">
                    <ArticleCoverGraphic
                      variant={article.coverVariant}
                      className="w-full"
                      ratio="4 / 3"
                    />
                  </div>
                </Link>

                <div className="sm:col-span-7 flex flex-col justify-between">
                  <div className="flex items-center gap-2.5 type-tech text-[var(--muted)]">
                    <span className="text-[var(--accent-text)]">{article.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{article.readingTime}</span>
                  </div>

                  <h3 className="font-display text-xl sm:text-2xl font-medium tracking-[-0.025em] mt-3 leading-[1.15]">
                    <Link
                      to={`/insights/${article.slug}`}
                      className="hover:text-[var(--accent-text)] transition-colors"
                    >
                      {article.title}
                    </Link>
                  </h3>

                  <p className="text-sm text-[var(--text)] mt-3 leading-relaxed">
                    {article.summary}
                  </p>

                  <div className="mt-5">
                    <Link
                      to={`/insights/${article.slug}`}
                      className="editorial-link text-sm font-medium text-[var(--foreground)] hover:text-[var(--accent-text)]"
                    >
                      <span>Read article</span>
                      <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
