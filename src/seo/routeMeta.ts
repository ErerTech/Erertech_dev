import {
  COMPANY_CONFIG,
  getActiveSocialLinks,
  normalizeOptionalString,
} from '../config/company';
import { ARTICLES } from '../data/articles';
import { OPEN_POSITIONS } from '../data/careers';
import { PROJECTS } from '../data/projects';
import { SERVICES } from '../data/services';
import type {
  ArticleItem,
  CompanyConfig,
  JobOpening,
  ProjectItem,
  ServiceItem,
} from '../types';

export const SITE_URL = COMPANY_CONFIG.website.replace(/\/+$/, '');
export const OG_IMAGE_PATH = '/og-image.png';
export const OG_IMAGE_URL = `${SITE_URL}${OG_IMAGE_PATH}`;
export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;
export const LOGO_ICON_URL = `${SITE_URL}/icon-512.png`;

export const HOMEPAGE_TITLE =
  'ErerTech — Software Engineering & Digital Solutions in Ethiopia';
export const HOMEPAGE_DESCRIPTION =
  'ErerTech is a software engineering studio in Addis Ababa, Ethiopia, specializing in custom software, websites, mobile apps, enterprise systems and cybersecurity.';

export interface RouteSeoMetadata {
  title: string;
  description: string;
  path: string;
  canonicalUrl: string;
  ogType: 'website' | 'article';
  ogImage: string;
  ogImageAlt: string;
  noIndex: boolean;
  isNotFound: boolean;
  jsonLd: Record<string, unknown>[];
}

export interface SitemapSourceData {
  services?: ServiceItem[];
  projects?: ProjectItem[];
  articles?: ArticleItem[];
  jobs?: JobOpening[];
}

export interface SitemapEntry {
  path: string;
  changefreq: 'weekly' | 'monthly' | 'yearly';
  priority: string;
}

export function normalizePathname(rawPathname: string): string {
  const withoutQuery = rawPathname.split('?')[0]?.split('#')[0] ?? '/';
  if (!withoutQuery || withoutQuery === '/') return '/';
  const leading = withoutQuery.startsWith('/') ? withoutQuery : `/${withoutQuery}`;
  return leading.replace(/\/+$/, '') || '/';
}

export function buildCanonicalUrl(routePath: string): string {
  const normalized = normalizePathname(routePath);
  return normalized === '/' ? `${SITE_URL}/` : `${SITE_URL}${normalized}`;
}

export function buildOrganizationSchema(
  config: CompanyConfig = COMPANY_CONFIG,
): Record<string, unknown> {
  const siteUrl = config.website.replace(/\/+$/, '');
  const address: Record<string, unknown> = {
    '@type': 'PostalAddress',
    addressLocality: config.city,
    addressCountry: 'ET',
  };
  const officeAddress = normalizeOptionalString(config.contact.officeAddress);
  if (officeAddress) {
    address.streetAddress = officeAddress;
  }

  const org: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${siteUrl}/#organization`,
    name: config.name,
    url: siteUrl,
    logo: {
      '@type': 'ImageObject',
      url: `${siteUrl}/icon-512.png`,
      width: 512,
      height: 512,
    },
    image: `${siteUrl}${OG_IMAGE_PATH}`,
    description: HOMEPAGE_DESCRIPTION,
    address,
    areaServed: ['Ethiopia', 'East Africa', 'Worldwide'],
  };

  const mainEmail = normalizeOptionalString(config.contact.mainEmail);
  if (mainEmail) {
    org.email = mainEmail;
  }
  const phone = normalizeOptionalString(config.contact.phone);
  if (phone) {
    org.telephone = phone;
  }
  if (typeof config.legal.foundingYear === 'number' && Number.isInteger(config.legal.foundingYear)) {
    org.foundingDate = String(config.legal.foundingYear);
  }

  const contactPoints: Record<string, unknown>[] = [];
  const salesEmail = normalizeOptionalString(config.contact.salesEmail);
  if (salesEmail) {
    contactPoints.push({
      '@type': 'ContactPoint',
      contactType: 'sales',
      email: salesEmail,
      availableLanguage: [config.language],
    });
  }
  const supportEmail = normalizeOptionalString(config.contact.supportEmail);
  if (supportEmail) {
    contactPoints.push({
      '@type': 'ContactPoint',
      contactType: 'technical support',
      email: supportEmail,
      availableLanguage: [config.language],
    });
  }
  const securityContact = normalizeOptionalString(config.contact.securityContact);
  if (securityContact) {
    const isEmail = securityContact.includes('@') && !securityContact.startsWith('http');
    contactPoints.push({
      '@type': 'ContactPoint',
      contactType: 'security',
      ...(isEmail ? { email: securityContact } : { url: securityContact }),
      availableLanguage: [config.language],
    });
  }
  if (contactPoints.length > 0) {
    org.contactPoint = contactPoints;
  }

  const confirmedSocialUrls = getActiveSocialLinks(config).map((link) => link.url);
  if (confirmedSocialUrls.length > 0) {
    org.sameAs = confirmedSocialUrls;
  }

  return org;
}

export function buildWebSiteSchema(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    name: COMPANY_CONFIG.name,
    url: `${SITE_URL}/`,
    description: HOMEPAGE_DESCRIPTION,
    inLanguage: COMPANY_CONFIG.languageCode,
    publisher: {
      '@id': `${SITE_URL}/#organization`,
    },
  };
}

export function buildBreadcrumbSchema(
  items: Array<{ name: string; path: string }>,
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((entry, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: entry.name,
      item: buildCanonicalUrl(entry.path),
    })),
  };
}

export function buildServiceSchema(service: ServiceItem): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.name,
    serviceType: service.name,
    description: service.heroSubtitle,
    url: buildCanonicalUrl(service.route),
    provider: {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: COMPANY_CONFIG.name,
      url: SITE_URL,
    },
    areaServed: ['Ethiopia', 'East Africa', 'Worldwide'],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: `${service.name} Capabilities`,
      itemListElement: service.capabilities.map((cap) => ({
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: cap.title,
          description: cap.description,
        },
      })),
    },
  };
}

export function buildArticleSchema(article: ArticleItem): Record<string, unknown> {
  const url = buildCanonicalUrl(`/insights/${article.slug}`);
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.summary,
    articleSection: article.category,
    inLanguage: 'en',
    image: OG_IMAGE_URL,
    author: {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: COMPANY_CONFIG.name,
      url: SITE_URL,
    },
    publisher: {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: COMPANY_CONFIG.name,
      url: SITE_URL,
      logo: {
        '@type': 'ImageObject',
        url: LOGO_ICON_URL,
        width: 512,
        height: 512,
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': url,
    },
  };
}

function makeRouteMeta(input: {
  title: string;
  description: string;
  path: string;
  ogType?: 'website' | 'article';
  ogImageAlt?: string;
  noIndex?: boolean;
  isNotFound?: boolean;
  jsonLd: Record<string, unknown>[];
}): RouteSeoMetadata {
  const normalizedPath = normalizePathname(input.path);
  return {
    title: input.title,
    description: input.description,
    path: normalizedPath,
    canonicalUrl: buildCanonicalUrl(normalizedPath),
    ogType: input.ogType ?? 'website',
    ogImage: OG_IMAGE_URL,
    ogImageAlt:
      input.ogImageAlt ??
      'ErerTech — Software engineering and digital technology studio in Addis Ababa, Ethiopia',
    noIndex: input.noIndex ?? false,
    isNotFound: input.isNotFound ?? false,
    jsonLd: input.jsonLd,
  };
}

export function resolveRouteSeo(
  rawPathname: string,
  sources: SitemapSourceData = {},
): RouteSeoMetadata {
  const pathname = normalizePathname(rawPathname);
  const services = sources.services ?? SERVICES;
  const projects = sources.projects ?? PROJECTS;
  const articles = sources.articles ?? ARTICLES;
  const jobs = sources.jobs ?? OPEN_POSITIONS;

  if (pathname === '/') {
    return makeRouteMeta({
      title: HOMEPAGE_TITLE,
      description: HOMEPAGE_DESCRIPTION,
      path: '/',
      jsonLd: [buildOrganizationSchema(), buildWebSiteSchema()],
    });
  }

  if (pathname === '/studio') {
    return makeRouteMeta({
      title: 'Studio — ErerTech Software Engineering in Addis Ababa',
      description:
        'Learn about ErerTech, our engineering principles, six-stage delivery model, and Addis Ababa software studio built to international standards.',
      path: '/studio',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'AboutPage',
          name: 'About ErerTech Studio',
          url: buildCanonicalUrl('/studio'),
          description:
            'Software engineering and digital technology studio based in Addis Ababa, Ethiopia.',
          mainEntity: { '@id': `${SITE_URL}/#organization` },
        },
        buildOrganizationSchema(),
        buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Studio', path: '/studio' },
        ]),
      ],
    });
  }

  if (pathname === '/services') {
    return makeRouteMeta({
      title: 'Services — Custom Software, Web, Mobile, Enterprise & Security | ErerTech',
      description:
        'Explore ErerTech software engineering services: custom software, website development, mobile applications, enterprise systems, technology consulting, and cybersecurity.',
      path: '/services',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'ErerTech Services',
          url: buildCanonicalUrl('/services'),
          description:
            'Six core software engineering and digital technology disciplines delivered by ErerTech.',
        },
        {
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: 'ErerTech Engineering Services',
          itemListElement: services.map((service, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: service.name,
            url: buildCanonicalUrl(service.route),
          })),
        },
        buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Services', path: '/services' },
        ]),
      ],
    });
  }

  if (pathname.startsWith('/services/')) {
    const slug = pathname.slice('/services/'.length);
    const service = services.find((item) => item.slug === slug);
    if (service) {
      return makeRouteMeta({
        title: `${service.name} — ErerTech`,
        description: service.heroSubtitle,
        path: service.route,
        ogImageAlt: `${service.name} by ErerTech in Addis Ababa, Ethiopia`,
        jsonLd: [
          buildServiceSchema(service),
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: service.faqs.map((faq) => ({
              '@type': 'Question',
              name: faq.question,
              acceptedAnswer: {
                '@type': 'Answer',
                text: faq.answer,
              },
            })),
          },
          buildBreadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Services', path: '/services' },
            { name: service.name, path: service.route },
          ]),
        ],
      });
    }
  }

  if (pathname === '/work') {
    return makeRouteMeta({
      title: 'Work & Concept Studies — ErerTech',
      description:
        'Review selected architectural concept studies from ErerTech across enterprise operations platforms, mobile commerce, and accessible digital service portals.',
      path: '/work',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'ErerTech Work & Concept Studies',
          url: buildCanonicalUrl('/work'),
          description:
            'Architectural and interface concept studies built by ErerTech in Addis Ababa, Ethiopia.',
        },
        buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Work', path: '/work' },
        ]),
      ],
    });
  }

  if (pathname.startsWith('/work/')) {
    const slug = pathname.slice('/work/'.length);
    const project = projects.find((item) => item.slug === slug && item.published);
    if (project) {
      return makeRouteMeta({
        title: `${project.title} — ErerTech Work`,
        description: project.description,
        path: `/work/${project.slug}`,
        ogImageAlt: `${project.title} — ErerTech architectural concept study`,
        jsonLd: [
          {
            '@context': 'https://schema.org',
            '@type': 'CreativeWork',
            name: project.title,
            description: project.description,
            genre: project.category,
            url: buildCanonicalUrl(`/work/${project.slug}`),
            creator: {
              '@type': 'Organization',
              '@id': `${SITE_URL}/#organization`,
              name: COMPANY_CONFIG.name,
              url: SITE_URL,
            },
            keywords: project.technologies.join(', '),
          },
          buildBreadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Work', path: '/work' },
            { name: project.title, path: `/work/${project.slug}` },
          ]),
        ],
      });
    }
  }

  if (pathname === '/industries') {
    return makeRouteMeta({
      title: 'Industries — Digital Solution Opportunities | ErerTech',
      description:
        'Explore software engineering opportunities ErerTech supports across financial services, healthcare, education, government, retail, logistics, manufacturing, real estate, agriculture, and SMEs.',
      path: '/industries',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: 'Industries Supported by ErerTech',
          url: buildCanonicalUrl('/industries'),
        },
        buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Industries', path: '/industries' },
        ]),
      ],
    });
  }

  if (pathname === '/technologies') {
    return makeRouteMeta({
      title: 'Technologies — Engineering Stack & Architecture | ErerTech',
      description:
        'Explore the frontend, backend, mobile, database, cloud, DevOps, UI/UX design, and security engineering technologies evaluated by ErerTech.',
      path: '/technologies',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: 'ErerTech Technologies',
          url: buildCanonicalUrl('/technologies'),
        },
        buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Technologies', path: '/technologies' },
        ]),
      ],
    });
  }

  if (pathname === '/insights') {
    return makeRouteMeta({
      title: 'Insights — Engineering Perspectives & Technical Articles | ErerTech',
      description:
        'Read original technical articles from ErerTech on scalable software architecture, custom software strategy, and security by design.',
      path: '/insights',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'Blog',
          name: 'ErerTech Insights',
          url: buildCanonicalUrl('/insights'),
          description:
            'Technical articles and engineering perspectives from ErerTech in Addis Ababa, Ethiopia.',
          publisher: {
            '@type': 'Organization',
            '@id': `${SITE_URL}/#organization`,
            name: COMPANY_CONFIG.name,
            url: SITE_URL,
          },
          blogPost: articles.map((article) => ({
            '@type': 'BlogPosting',
            headline: article.title,
            description: article.summary,
            url: buildCanonicalUrl(`/insights/${article.slug}`),
          })),
        },
        buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Insights', path: '/insights' },
        ]),
      ],
    });
  }

  if (pathname.startsWith('/insights/')) {
    const slug = pathname.slice('/insights/'.length);
    const article = articles.find((item) => item.slug === slug);
    if (article) {
      return makeRouteMeta({
        title: `${article.title} — ErerTech Insights`,
        description: article.summary,
        path: `/insights/${article.slug}`,
        ogType: 'article',
        ogImageAlt: `${article.title} — ErerTech Insights`,
        jsonLd: [
          buildArticleSchema(article),
          buildBreadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Insights', path: '/insights' },
            { name: article.title, path: `/insights/${article.slug}` },
          ]),
        ],
      });
    }
  }

  if (pathname === '/careers') {
    return makeRouteMeta({
      title: 'Careers — Engineering Studio in Addis Ababa | ErerTech',
      description:
        'Explore engineering craft, studio working culture, and confirmed opportunities at ErerTech in Addis Ababa, Ethiopia.',
      path: '/careers',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: 'Careers at ErerTech',
          url: buildCanonicalUrl('/careers'),
        },
        buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Careers', path: '/careers' },
        ]),
      ],
    });
  }

  if (pathname.startsWith('/careers/')) {
    const slug = pathname.slice('/careers/'.length);
    const job = jobs.find((item) => item.slug === slug && item.published);
    if (job) {
      return makeRouteMeta({
        title: `${job.title} — Careers at ErerTech`,
        description: job.summary,
        path: `/careers/${job.slug}`,
        jsonLd: [
          {
            '@context': 'https://schema.org',
            '@type': 'JobPosting',
            title: job.title,
            description: job.summary,
            employmentType: job.type,
            hiringOrganization: {
              '@type': 'Organization',
              name: COMPANY_CONFIG.name,
              sameAs: SITE_URL,
            },
            jobLocation: {
              '@type': 'Place',
              address: {
                '@type': 'PostalAddress',
                addressLocality: COMPANY_CONFIG.city,
                addressCountry: 'ET',
              },
            },
          },
          buildBreadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Careers', path: '/careers' },
            { name: job.title, path: `/careers/${job.slug}` },
          ]),
        ],
      });
    }
  }

  if (pathname === '/contact') {
    return makeRouteMeta({
      title: 'Contact — ErerTech Addis Ababa',
      description:
        'Contact ErerTech in Addis Ababa, Ethiopia regarding custom software development, websites, mobile applications, enterprise systems, consulting, or cybersecurity.',
      path: '/contact',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'ContactPage',
          name: 'Contact ErerTech',
          url: buildCanonicalUrl('/contact'),
          mainEntity: { '@id': `${SITE_URL}/#organization` },
        },
        buildOrganizationSchema(),
        buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Contact', path: '/contact' },
        ]),
      ],
    });
  }

  if (pathname === '/start-project') {
    return makeRouteMeta({
      title: 'Start a Project — Project Inquiry | ErerTech',
      description:
        'Scope your custom software, web, mobile, enterprise system, consulting, or cybersecurity project with ErerTech in Addis Ababa.',
      path: '/start-project',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: 'Start a Project with ErerTech',
          url: buildCanonicalUrl('/start-project'),
        },
        buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Start a Project', path: '/start-project' },
        ]),
      ],
    });
  }

  if (pathname === '/privacy') {
    return makeRouteMeta({
      title: 'Privacy Policy — ErerTech',
      description:
        'Read how the ErerTech website handles theme preferences, contact inquiries, and project scoping submissions.',
      path: '/privacy',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: 'ErerTech Privacy Policy',
          url: buildCanonicalUrl('/privacy'),
        },
        buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Privacy Policy', path: '/privacy' },
        ]),
      ],
    });
  }

  if (pathname === '/terms') {
    return makeRouteMeta({
      title: 'Terms of Use — ErerTech',
      description:
        'Review the terms of use governing access to the official ErerTech website and published engineering content.',
      path: '/terms',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: 'ErerTech Terms of Use',
          url: buildCanonicalUrl('/terms'),
        },
        buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Terms of Use', path: '/terms' },
        ]),
      ],
    });
  }

  // Fallback for /404, unpublished items, and unknown routes
  return makeRouteMeta({
    title: `Page Not Found (404) — ${COMPANY_CONFIG.name}`,
    description: `The requested page could not be found on ${COMPANY_CONFIG.domain}. Explore ${COMPANY_CONFIG.name} software engineering services, studio profile, and insights.`,
    path: '/404',
    noIndex: true,
    isNotFound: true,
    jsonLd: [],
  });
}

export function getIndexableSitemapEntries(sources: SitemapSourceData = {}): SitemapEntry[] {
  const services = sources.services ?? SERVICES;
  const projects = (sources.projects ?? PROJECTS).filter((project) => project.published);
  const articles = sources.articles ?? ARTICLES;
  const jobs = (sources.jobs ?? OPEN_POSITIONS).filter((job) => job.published);

  const entries: SitemapEntry[] = [
    { path: '/', changefreq: 'weekly', priority: '1.0' },
    { path: '/studio', changefreq: 'monthly', priority: '0.8' },
    { path: '/services', changefreq: 'monthly', priority: '0.9' },
    ...services.map((service) => ({
      path: service.route,
      changefreq: 'monthly' as const,
      priority: '0.9',
    })),
    { path: '/work', changefreq: 'monthly', priority: '0.8' },
    ...projects.map((project) => ({
      path: `/work/${project.slug}`,
      changefreq: 'monthly' as const,
      priority: '0.7',
    })),
    { path: '/industries', changefreq: 'monthly', priority: '0.8' },
    { path: '/technologies', changefreq: 'monthly', priority: '0.7' },
    { path: '/insights', changefreq: 'weekly', priority: '0.8' },
    ...articles.map((article) => ({
      path: `/insights/${article.slug}`,
      changefreq: 'monthly' as const,
      priority: '0.7',
    })),
    { path: '/careers', changefreq: 'monthly', priority: '0.6' },
    ...jobs.map((job) => ({
      path: `/careers/${job.slug}`,
      changefreq: 'weekly' as const,
      priority: '0.6',
    })),
    { path: '/contact', changefreq: 'monthly', priority: '0.8' },
    { path: '/start-project', changefreq: 'monthly', priority: '0.8' },
    { path: '/privacy', changefreq: 'yearly', priority: '0.3' },
    { path: '/terms', changefreq: 'yearly', priority: '0.3' },
  ];

  return entries;
}

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function buildSitemapXml(sources: SitemapSourceData = {}): string {
  const entries = getIndexableSitemapEntries(sources);
  const urlLines = entries.map(
    (entry) =>
      `  <url>\n    <loc>${escapeXml(buildCanonicalUrl(entry.path))}</loc>\n    <changefreq>${entry.changefreq}</changefreq>\n    <priority>${entry.priority}</priority>\n  </url>`,
  );

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlLines.join('\n')}\n</urlset>\n`;
}

export function buildRobotsTxt(): string {
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
    'Disallow: /404',
    '',
    `Sitemap: ${SITE_URL}/sitemap.xml`,
    '',
  ].join('\n');
}

export function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function serializeJsonLdSafe(data: Record<string, unknown>[]): string {
  const payload = data.length === 1 ? data[0] : data;
  return JSON.stringify(payload)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');
}

export function renderSeoHeadTags(
  seo: RouteSeoMetadata,
  options: { googleSiteVerification?: string } = {},
): string {
  const robotsValue = seo.noIndex ? 'noindex, follow' : 'index, follow';
  const tags: string[] = [
    `<title>${escapeHtmlAttr(seo.title)}</title>`,
    `<meta name="description" content="${escapeHtmlAttr(seo.description)}" />`,
    `<meta name="robots" content="${robotsValue}" />`,
    `<link rel="canonical" href="${escapeHtmlAttr(seo.canonicalUrl)}" />`,
  ];

  const verificationToken = options.googleSiteVerification?.trim();
  if (verificationToken) {
    tags.push(
      `<meta name="google-site-verification" content="${escapeHtmlAttr(verificationToken)}" />`,
    );
  }

  tags.push(
    `<meta property="og:site_name" content="${escapeHtmlAttr(COMPANY_CONFIG.name)}" />`,
    `<meta property="og:locale" content="en_US" />`,
    `<meta property="og:type" content="${seo.ogType}" />`,
    `<meta property="og:url" content="${escapeHtmlAttr(seo.canonicalUrl)}" />`,
    `<meta property="og:title" content="${escapeHtmlAttr(seo.title)}" />`,
    `<meta property="og:description" content="${escapeHtmlAttr(seo.description)}" />`,
    `<meta property="og:image" content="${escapeHtmlAttr(seo.ogImage)}" />`,
    `<meta property="og:image:width" content="${OG_IMAGE_WIDTH}" />`,
    `<meta property="og:image:height" content="${OG_IMAGE_HEIGHT}" />`,
    `<meta property="og:image:alt" content="${escapeHtmlAttr(seo.ogImageAlt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtmlAttr(seo.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtmlAttr(seo.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtmlAttr(seo.ogImage)}" />`,
    `<meta name="twitter:image:alt" content="${escapeHtmlAttr(seo.ogImageAlt)}" />`,
  );

  if (seo.jsonLd.length > 0) {
    tags.push(
      `<script id="erertech-page-jsonld" type="application/ld+json">${serializeJsonLdSafe(seo.jsonLd)}</script>`,
    );
  }

  return tags.map((line) => `    ${line}`).join('\n');
}

const SEO_BLOCK_REGEX = /<!-- SEO_HEAD_START -->[\s\S]*?<!-- SEO_HEAD_END -->/;

export function injectSeoIntoHtml(
  templateHtml: string,
  seo: RouteSeoMetadata,
  options: { googleSiteVerification?: string } = {},
): string {
  const renderedBlock = `<!-- SEO_HEAD_START -->\n${renderSeoHeadTags(seo, options)}\n    <!-- SEO_HEAD_END -->`;
  if (SEO_BLOCK_REGEX.test(templateHtml)) {
    return templateHtml.replace(SEO_BLOCK_REGEX, () => renderedBlock);
  }
  return templateHtml.replace('</head>', () => `${renderedBlock}\n  </head>`);
}
