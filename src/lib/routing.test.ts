import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isRouteActive,
  resolveNotFoundContext,
  resolvePreselectedService,
} from './routing';

test('isRouteActive matches exact root and nested section routes cleanly', () => {
  assert.equal(isRouteActive('/', '/'), true);
  assert.equal(isRouteActive('/studio', '/'), false);
  assert.equal(isRouteActive('/services', '/services'), true);
  assert.equal(isRouteActive('/services/cybersecurity', '/services'), true);
  assert.equal(isRouteActive('/services/cybersecurity', '/services/cybersecurity'), true);
  assert.equal(isRouteActive('/services/web-development', '/services/cybersecurity'), false);
  assert.equal(isRouteActive('/work/enterprise-operations-platform', '/work'), true);
  assert.equal(isRouteActive('/work-other', '/work'), false);
});

test('resolvePreselectedService maps slugs and names to canonical SERVICE_OPTIONS', () => {
  assert.equal(resolvePreselectedService('cybersecurity'), 'Cybersecurity');
  assert.equal(resolvePreselectedService('software-development'), 'Software Development');
  assert.equal(resolvePreselectedService('web-development'), 'Website Development');
  assert.equal(resolvePreselectedService('mobile-development'), 'Mobile Applications');
  assert.equal(resolvePreselectedService('enterprise-systems'), 'Enterprise Systems');
  assert.equal(resolvePreselectedService('technology-consulting'), 'Technology Consulting');
  assert.equal(resolvePreselectedService('unknown-service'), null);
  assert.equal(resolvePreselectedService(null), null);
});

test('resolveNotFoundContext tailors recovery links for unknown dynamic slugs', () => {
  assert.equal(resolveNotFoundContext('/work/missing-study').secondaryTo, '/work');
  assert.equal(resolveNotFoundContext('/insights/missing-article').secondaryTo, '/insights');
  assert.equal(resolveNotFoundContext('/careers/missing-role').secondaryTo, '/careers');
  assert.equal(resolveNotFoundContext('/services/missing-service').secondaryTo, '/services');
  assert.equal(resolveNotFoundContext('/404').secondaryTo, '/services');
});
