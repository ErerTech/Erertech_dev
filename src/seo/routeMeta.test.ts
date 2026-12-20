import assert from 'node:assert/strict';
import test from 'node:test';
import { COMPANY_CONFIG } from '../config/company';
import { ARTICLES } from '../data/articles';
import { PROJECTS } from '../data/projects';
import { SERVICES } from '../data/services';
import {
  HOMEPAGE_DESCRIPTION,
  HOMEPAGE_TITLE,
  OG_IMAGE_URL,
  SITE_URL,
  buildOrganizationSchema,
  buildRobotsTxt,
  buildSitemapXml,
  getIndexableSitemapEntries,
  injectSeoIntoHtml,
  resolveRouteSeo,
} from './routeMeta';

test('homepage metadata uses exact required title, description, canonical, OG image, and accurate Organization/WebSite JSON-LD', () => {
  const seo = resolveRouteSeo('/');
  assert.equal(seo.title, HOMEPAGE_TITLE);
  assert.equal(seo.description, HOMEPAGE_DESCRIPTION);
  assert.equal(seo.canonicalUrl, 'https://erertech.dev/');
  assert.equal(seo.ogType, 'website');
  assert.equal(seo.ogImage, OG_IMAGE_URL);
  assert.equal(seo.noIndex, false);
  assert.equal(seo.isNotFound, false);

  const org = seo.jsonLd.find((entry) => entry['@type'] === 'Organization');
  const website = seo.jsonLd.find((entry) => entry['@type'] === 'WebSite');
  assert.ok(org, 'Organization JSON-LD must be present on homepage');
  assert.ok(website, 'WebSite JSON-LD must be present on homepage');
  assert.equal(org.name, 'ErerTech');
  assert.equal(org.url, SITE_URL);
  assert.equal((org.address as Record<string, unknown>).addressLocality, 'Addis Ababa');
  assert.equal((org.address as Record<string, unknown>).addressCountry, 'ET');

  // Strict factual integrity: no fake ratings, reviews, street address, phone, email, or unconfirmed social links
  assert.equal('aggregateRating' in org, false);
  assert.equal('review' in org, false);
  assert.equal('sameAs' in org, false);
  assert.equal('email' in org, false);
  assert.equal('telephone' in org, false);
  assert.equal('foundingDate' in org, false);
  assert.equal('contactPoint' in org, false);
  assert.equal('streetAddress' in (org.address as Record<string, unknown>), false);
});

test('buildOrganizationSchema includes optional contact, legal, and social fields only when configured', () => {
  const configuredOrg = buildOrganizationSchema({
    ...COMPANY_CONFIG,
    contact: {
      ...COMPANY_CONFIG.contact,
      mainEmail: 'hello@erertech.dev',
      salesEmail: 'sales@erertech.dev',
      supportEmail: 'support@erertech.dev',
      securityContact: 'security@erertech.dev',
      phone: '+251 11 000 0000',
      officeAddress: 'Bole Sub-City, Addis Ababa',
    },
    legal: {
      foundingYear: 2024,
      businessRegistration: 'ET-REG-001',
    },
    socialLinks: COMPANY_CONFIG.socialLinks.map((item) =>
      item.key === 'linkedin'
        ? { ...item, url: 'https://www.linkedin.com/company/erertech' }
        : item,
    ),
  });

  assert.equal(configuredOrg.email, 'hello@erertech.dev');
  assert.equal(configuredOrg.telephone, '+251 11 000 0000');
  assert.equal(configuredOrg.foundingDate, '2024');
  assert.equal(
    (configuredOrg.address as Record<string, unknown>).streetAddress,
    'Bole Sub-City, Addis Ababa',
  );
  assert.deepEqual(configuredOrg.sameAs, ['https://www.linkedin.com/company/erertech']);
  assert.equal((configuredOrg.contactPoint as unknown[]).length, 3);
});

test('every public indexable route has a unique title, unique description, and valid canonical URL', () => {
  const entries = getIndexableSitemapEntries();
  assert.ok(entries.length >= 22, `Expected >= 22 indexable routes, got ${entries.length}`);

  const titles = new Set<string>();
  const descriptions = new Set<string>();

  for (const entry of entries) {
    const seo = resolveRouteSeo(entry.path);
    assert.equal(seo.isNotFound, false, `Expected ${entry.path} not to be 404`);
    assert.equal(seo.noIndex, false, `Expected ${entry.path} to be indexable`);
    assert.ok(seo.title.length >= 15, `Title too short for ${entry.path}: ${seo.title}`);
    assert.ok(seo.description.length >= 50, `Description too short for ${entry.path}`);
    assert.ok(
      seo.canonicalUrl.startsWith(`${SITE_URL}/`),
      `Canonical URL must use ${SITE_URL} for ${entry.path}`,
    );
    assert.equal(titles.has(seo.title), false, `Duplicate title found on ${entry.path}: ${seo.title}`);
    assert.equal(
      descriptions.has(seo.description),
      false,
      `Duplicate description found on ${entry.path}`,
    );
    titles.add(seo.title);
    descriptions.add(seo.description);
  }
});

test('service detail pages include Service, FAQPage, and BreadcrumbList JSON-LD', () => {
  for (const service of SERVICES) {
    const seo = resolveRouteSeo(service.route);
    assert.equal(seo.isNotFound, false);
    assert.equal(seo.canonicalUrl, `${SITE_URL}${service.route}`);

    const types = seo.jsonLd.map((item) => item['@type']);
    assert.ok(types.includes('Service'), `${service.route} missing Service schema`);
    assert.ok(types.includes('FAQPage'), `${service.route} missing FAQPage schema`);
    assert.ok(types.includes('BreadcrumbList'), `${service.route} missing BreadcrumbList schema`);
  }
});

test('article detail pages use og:type=article and include Article + BreadcrumbList JSON-LD', () => {
  for (const article of ARTICLES) {
    const seo = resolveRouteSeo(`/insights/${article.slug}`);
    assert.equal(seo.isNotFound, false);
    assert.equal(seo.ogType, 'article');
    const articleSchema = seo.jsonLd.find((item) => item['@type'] === 'Article');
    const breadcrumb = seo.jsonLd.find((item) => item['@type'] === 'BreadcrumbList');
    assert.ok(articleSchema, `Missing Article JSON-LD for ${article.slug}`);
    assert.ok(breadcrumb, `Missing BreadcrumbList JSON-LD for ${article.slug}`);
    assert.equal(articleSchema.headline, article.title);
    assert.equal(articleSchema.image, OG_IMAGE_URL);
  }
});

test('sitemap excludes unpublished projects, unpublished jobs, and /404', () => {
  const xml = buildSitemapXml({
    projects: [
      ...PROJECTS,
      {
        ...PROJECTS[0],
        slug: 'secret-unpublished-draft',
        title: 'Secret Unpublished Draft',
        published: false,
      },
    ],
    jobs: [
      {
        slug: 'draft-hidden-role',
        title: 'Draft Hidden Role',
        department: 'Engineering',
        location: 'Addis Ababa',
        type: 'Full-time',
        summary: 'Draft role',
        responsibilities: [],
        qualifications: [],
        published: false,
      },
      {
        slug: 'published-engineer-role',
        title: 'Senior Software Engineer',
        department: 'Engineering',
        location: 'Addis Ababa',
        type: 'Full-time',
        summary: 'Published role',
        responsibilities: [],
        qualifications: [],
        published: true,
      },
    ],
  });

  assert.ok(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>'));
  assert.ok(xml.includes('<loc>https://erertech.dev/</loc>'));
  assert.ok(xml.includes('<loc>https://erertech.dev/services/cybersecurity</loc>'));
  assert.ok(xml.includes('<loc>https://erertech.dev/careers/published-engineer-role</loc>'));
  assert.equal(xml.includes('secret-unpublished-draft'), false);
  assert.equal(xml.includes('draft-hidden-role'), false);
  assert.equal(xml.includes('/404'), false);
});

test('robots.txt allows public crawling, disallows /api/ and /404, and declares sitemap URL', () => {
  const robots = buildRobotsTxt();
  assert.ok(robots.includes('User-agent: *'));
  assert.ok(robots.includes('Allow: /'));
  assert.ok(robots.includes('Disallow: /api/'));
  assert.ok(robots.includes('Disallow: /404'));
  assert.ok(robots.includes('Sitemap: https://erertech.dev/sitemap.xml'));
});

test('unknown routes and unpublished project slugs resolve to 404 with noindex', () => {
  const unknown = resolveRouteSeo('/non-existent-route');
  assert.equal(unknown.isNotFound, true);
  assert.equal(unknown.noIndex, true);
  assert.equal(unknown.canonicalUrl, 'https://erertech.dev/404');

  const unpublishedProject = resolveRouteSeo('/work/hidden-project', {
    projects: [
      {
        ...PROJECTS[0],
        slug: 'hidden-project',
        published: false,
      },
    ],
  });
  assert.equal(unpublishedProject.isNotFound, true);
  assert.equal(unpublishedProject.noIndex, true);
});

test('injectSeoIntoHtml replaces SEO head block safely and conditionally injects Google Search Console verification', () => {
  const template = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <!-- SEO_HEAD_START -->
    <title>Default</title>
    <!-- SEO_HEAD_END -->
  </head>
  <body></body>
</html>`;

  const seo = resolveRouteSeo('/services/cybersecurity');
  const withoutVerification = injectSeoIntoHtml(template, seo);
  assert.ok(withoutVerification.includes('<title>Cybersecurity — ErerTech</title>'));
  assert.ok(
    withoutVerification.includes('<link rel="canonical" href="https://erertech.dev/services/cybersecurity" />'),
  );
  assert.ok(withoutVerification.includes('id="erertech-page-jsonld"'));
  assert.equal(withoutVerification.includes('google-site-verification'), false);

  const withVerification = injectSeoIntoHtml(template, seo, {
    googleSiteVerification: 'sample-token-"<>',
  });
  assert.ok(
    withVerification.includes(
      '<meta name="google-site-verification" content="sample-token-&quot;&lt;&gt;" />',
    ),
  );
});
