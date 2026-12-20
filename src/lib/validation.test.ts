import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BUDGET_OPTIONS,
  validateContactForm,
  validateProjectInquiry,
  validateProjectStep,
} from './validation';
import {
  filterArticles,
  filterProjectsByCategory,
  formatAddisAbabaTime,
  getPublishedProjects,
  resolveThemePreference,
} from './filters';
import { PROJECTS } from '../data/projects';
import { ARTICLES } from '../data/articles';

test('validateContactForm rejects empty submission with field errors', () => {
  const result = validateContactForm({});
  assert.equal(result.valid, false);
  assert.ok(result.errors.fullName);
  assert.ok(result.errors.email);
  assert.ok(result.errors.service);
  assert.ok(result.errors.message);
  assert.ok(result.errors.consent);
});

test('validateContactForm accepts valid inquiry', () => {
  const result = validateContactForm({
    fullName: 'Abebe Bikila',
    email: 'abebe@example.org',
    company: 'Addis Logistics',
    phone: '+251 11 000 0000',
    service: 'Enterprise Systems',
    message: 'We want to modernize our warehouse and procurement workflows.',
    consent: true,
  });
  assert.equal(result.valid, true);
  assert.deepEqual(result.errors, {});
});

test('validateContactForm rejects CRLF email injection, unlisted service, and link spam', () => {
  const result = validateContactForm({
    fullName: 'Abebe Bikila',
    email: "abebe@example.org\r\nBcc: attacker@evil.com",
    service: 'Unknown Service',
    phone: 'abc-123',
    message:
      'https://a.com https://b.com https://c.com https://d.com https://e.com https://f.com',
    consent: true,
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors.email);
  assert.ok(result.errors.service);
  assert.ok(result.errors.phone);
  assert.ok(result.errors.message);
});

test('validateProjectStep enforces step-by-step rules and USD/ETB currencies', () => {
  assert.equal(validateProjectStep(1, { services: [] }).valid, false);
  assert.equal(validateProjectStep(1, { services: ['Unlisted Service'] }).valid, false);
  assert.equal(validateProjectStep(1, { services: ['Website Development'] }).valid, true);

  assert.equal(
    validateProjectStep(3, {
      currency: 'ETB',
      budgetRange: BUDGET_OPTIONS.ETB[4],
      timeline: "Flexible / Let's discuss",
    }).valid,
    true,
  );

  const full = validateProjectInquiry({
    services: ['Software Development', 'Cybersecurity'],
    projectTitle: 'Operations Portal',
    description: 'Build an internal operations portal with strict role-based controls.',
    goals: 'Improve operational visibility',
    currency: 'USD',
    budgetRange: "Let's discuss",
    timeline: '1 – 3 months',
    fullName: 'Selam Tadesse',
    email: 'selam@example.com',
    company: 'Highland Manufacturing',
    phone: '',
    consent: true,
  });
  assert.equal(full.valid, true);
});

test('portfolio filtering respects published flag and category filters', () => {
  const withHidden = [
    ...PROJECTS,
    { ...PROJECTS[0], slug: 'draft-item', title: 'Hidden Draft', published: false },
  ];
  assert.equal(getPublishedProjects(withHidden).length, PROJECTS.length);

  const enterprise = filterProjectsByCategory(withHidden, 'Enterprise Systems');
  assert.equal(enterprise.length, 1);
  assert.equal(enterprise[0].isConcept, true);
});

test('article search filters by category and query and handles empty results', () => {
  const securityMatches = filterArticles(ARTICLES, 'All', 'least privilege');
  assert.equal(securityMatches.length, 0); // takeaways/summary/title/category search
  const titleMatch = filterArticles(ARTICLES, 'All', 'security by design');
  assert.equal(titleMatch.length, 1);
  assert.equal(titleMatch[0].slug, 'security-by-design-in-modern-software-engineering');

  const empty = filterArticles(ARTICLES, 'Cybersecurity', 'nonexistent-topic-xyz');
  assert.equal(empty.length, 0);
});

test('theme resolution follows system preference by default', () => {
  assert.equal(resolveThemePreference('system', true), 'dark');
  assert.equal(resolveThemePreference('system', false), 'light');
  assert.equal(resolveThemePreference('light', true), 'light');
  assert.equal(resolveThemePreference('dark', false), 'dark');
});

test('Addis Ababa local time formats as HH:MM:SS in UTC+3', () => {
  const utcMidnight = new Date('2026-06-15T00:00:00Z');
  assert.equal(formatAddisAbabaTime(utcMidnight), '03:00:00');
});
