import type { ArticleItem, ProjectItem, ThemePreference, ResolvedTheme } from '../types';

export function getPublishedProjects(projects: ProjectItem[]): ProjectItem[] {
  return projects.filter((p) => p.published);
}

export function getProjectCategories(projects: ProjectItem[]): string[] {
  const categories = new Set<string>();
  for (const project of getPublishedProjects(projects)) {
    categories.add(project.category);
  }
  return ['All', ...Array.from(categories)];
}

export function filterProjectsByCategory(
  projects: ProjectItem[],
  category: string,
): ProjectItem[] {
  const published = getPublishedProjects(projects);
  if (!category || category === 'All') {
    return published;
  }
  return published.filter((p) => p.category === category);
}

export function getArticleCategories(articles: ArticleItem[]): string[] {
  const categories = new Set<string>();
  for (const article of articles) {
    categories.add(article.category);
  }
  return ['All', ...Array.from(categories)];
}

export function filterArticles(
  articles: ArticleItem[],
  category: string,
  query: string,
): ArticleItem[] {
  const normalizedQuery = query.trim().toLowerCase();
  return articles.filter((article) => {
    const matchesCategory = !category || category === 'All' || article.category === category;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;
    const haystack = [
      article.title,
      article.category,
      article.summary,
      ...article.keyTakeaways,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  });
}

export function resolveThemePreference(
  preference: ThemePreference,
  systemPrefersDark: boolean,
): ResolvedTheme {
  if (preference === 'dark') return 'dark';
  if (preference === 'light') return 'light';
  return systemPrefersDark ? 'dark' : 'light';
}

export function formatAddisAbabaTime(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Addis_Ababa',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(date);
}
