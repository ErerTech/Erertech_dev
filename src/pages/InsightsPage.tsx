import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { COMPANY_CONFIG } from '../config/company';
import { ARTICLES } from '../data/articles';
import { filterArticles, getArticleCategories } from '../lib/filters';
import { ArticleCoverGraphic } from '../components/graphics/TechnicalIllustrations';
import { PageSEO } from '../components/seo/PageSEO';
import { DirectionalArrow, SectionLabel } from '../components/ui/EditorialPrimitives';

export function InsightsPage() {
  const categories = getArticleCategories(ARTICLES);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [query, setQuery] = useState<string>('');

  const filtered = filterArticles(ARTICLES, selectedCategory, query);
  const featured = ARTICLES[0];
  const isFiltering = selectedCategory !== 'All' || query.trim().length > 0;

  return (
    <>
      <PageSEO
        title="Insights — ErerTech Engineering Perspectives"
        description="Read original technical articles from ErerTech on scalable software architecture, custom software strategy, and security by design."
        path="/insights"
        jsonLd={[
          {
            '@context': 'https://schema.org',
            '@type': 'Blog',
            name: 'ErerTech Insights',
            url: `${COMPANY_CONFIG.website}/insights`,
            publisher: {
              '@type': 'Organization',
              name: COMPANY_CONFIG.name,
              url: COMPANY_CONFIG.website,
            },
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
            ],
          },
        ]}
      />

      <section className="border-b border-[var(--border)]">
        <div className="erer-container py-14 sm:py-28">
          <SectionLabel text="INSIGHTS & ENGINEERING NOTES" showIndicator />
          <h1 className="type-page mt-6 max-w-4xl">
            What we&apos;re thinking<span className="text-[var(--accent)]">.</span>
          </h1>
          <p className="type-body-lg text-[var(--text)] mt-7 max-w-2xl">
            Practical writing on software architecture, digital strategy, and security
            engineering for technical leaders and growing businesses.
          </p>

          {/* Search & Category Controls */}
          <div className="mt-10 sm:mt-12 flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 border-b border-[var(--border)]">
            <div
              role="group"
              aria-label="Filter articles by category"
              className="flex flex-wrap gap-x-5 sm:gap-x-8 gap-y-1"
            >
              {categories.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedCategory(cat)}
                    className={`relative min-h-[44px] inline-flex items-center pb-2 sm:pb-4 text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
                      active
                        ? 'text-[var(--foreground)]'
                        : 'text-[var(--muted)] hover:text-[var(--foreground)]'
                    }`}
                  >
                    {cat}
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-[var(--accent)]"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full md:w-80 pb-1 sm:pb-2">
              <label htmlFor="insights-search" className="sr-only">
                Search insights articles
              </label>
              <Search
                className="w-4 h-4 text-[var(--muted)] absolute left-0 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="insights-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search articles..."
                className="w-full min-h-[44px] scroll-mt-24 pl-7 pr-11 py-2 text-base sm:text-sm bg-transparent border-0 text-[var(--foreground)] placeholder:text-[var(--muted)] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search query"
                  className="absolute right-0 top-1/2 -translate-y-1/2 w-11 h-11 inline-flex items-center justify-center text-[var(--muted)] hover:text-[var(--foreground)]"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Featured Lead Article when not actively filtering */}
      {!isFiltering && featured && (
        <section className="py-16 sm:py-24 border-b border-[var(--border)]">
          <div className="erer-container grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <Link to={`/insights/${featured.slug}`} className="lg:col-span-6 block group">
              <div className="transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-1">
                <ArticleCoverGraphic variant={featured.coverVariant} />
              </div>
            </Link>
            <div className="lg:col-span-6">
              <div className="flex items-center gap-3 type-tech text-[var(--muted)]">
                <span className="text-[var(--accent-text)]">FEATURED</span>
                <span aria-hidden="true">/</span>
                <span>{featured.category}</span>
                <span aria-hidden="true">·</span>
                <span>{featured.readingTime}</span>
              </div>
              <h2 className="font-display text-3xl sm:text-5xl font-medium tracking-[-0.03em] mt-4 leading-[1.06]">
                <Link
                  to={`/insights/${featured.slug}`}
                  className="hover:text-[var(--accent-text)] transition-colors"
                >
                  {featured.title}
                </Link>
              </h2>
              <p className="type-body-lg text-[var(--text)] mt-5">{featured.summary}</p>
              <div className="mt-7">
                <Link
                  to={`/insights/${featured.slug}`}
                  className="group editorial-link text-sm font-medium text-[var(--foreground)] hover:text-[var(--accent-text)]"
                >
                  <span>Read featured article</span>
                  <DirectionalArrow direction="up-right" className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Article Archive */}
      <section className="erer-section">
        <div className="erer-container">
          {filtered.length === 0 ? (
            <div className="border-t border-b border-[var(--border)] py-14 sm:py-16 text-center max-w-xl mx-auto">
              <div className="type-tech text-[var(--accent-text)]">NO MATCHING ARTICLES</div>
              <h2 className="font-display text-2xl sm:text-3xl font-medium mt-4">
                No insights matched your search.
              </h2>
              <p className="text-base text-[var(--text)] mt-3">
                Try broadening your keywords or clearing the active category filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setSelectedCategory('All');
                }}
                className="mt-7 min-h-[44px] inline-flex items-center editorial-link text-sm font-medium text-[var(--foreground)] hover:text-[var(--accent-text)]"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-12">
              {filtered.map((article) => (
                <article key={article.slug} className="group flex flex-col">
                  <Link to={`/insights/${article.slug}`} className="block">
                    <div className="transition-transform duration-300 group-hover:-translate-y-1">
                      <ArticleCoverGraphic variant={article.coverVariant} />
                    </div>
                  </Link>
                  <div className="mt-6 flex items-center gap-3 type-tech text-[var(--muted)]">
                    <span className="text-[var(--accent-text)]">{article.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{article.readingTime}</span>
                  </div>
                  <h2 className="font-display text-2xl font-medium mt-3 leading-snug">
                    <Link
                      to={`/insights/${article.slug}`}
                      className="hover:text-[var(--accent-text)] transition-colors"
                    >
                      {article.title}
                    </Link>
                  </h2>
                  <p className="text-sm sm:text-base text-[var(--text)] mt-3 leading-relaxed flex-1">
                    {article.summary}
                  </p>
                  <div className="mt-6 pt-4 border-t border-[var(--border)]">
                    <Link
                      to={`/insights/${article.slug}`}
                      className="group editorial-link text-sm font-medium text-[var(--foreground)] hover:text-[var(--accent-text)]"
                    >
                      <span>Read article</span>
                      <DirectionalArrow direction="up-right" className="w-4 h-4" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
