import assert from 'node:assert/strict';
import test from 'node:test';
import type { CompanyConfig } from '../types';
import {
  COMPANY_CONFIG,
  getActiveSocialLinks,
  getConfiguredContactChannels,
  getCopyrightYearRange,
  getTelHref,
  getWhatsAppUrl,
  hasDirectContactInfo,
} from './company';

test('COMPANY_CONFIG stores exact confirmed ErerTech identity and brand constants', () => {
  assert.equal(COMPANY_CONFIG.name, 'ErerTech');
  assert.equal(COMPANY_CONFIG.domain, 'erertech.dev');
  assert.equal(COMPANY_CONFIG.website, 'https://erertech.dev');
  assert.equal(COMPANY_CONFIG.country, 'Ethiopia');
  assert.equal(COMPANY_CONFIG.city, 'Addis Ababa');
  assert.equal(COMPANY_CONFIG.timezone, 'Africa/Addis_Ababa');
  assert.equal(COMPANY_CONFIG.language, 'English');
  assert.deepEqual(COMPANY_CONFIG.brandColors, {
    orange: '#FF5700',
    white: '#FFFFFF',
    black: '#101010',
  });
  assert.equal(COMPANY_CONFIG.tagline, "We engineer what's next.");
  assert.equal(
    COMPANY_CONFIG.brandStatement,
    'Built in Addis Ababa. Engineered for the world.',
  );
});

test('all unconfirmed optional company values remain null by default', () => {
  for (const [key, value] of Object.entries(COMPANY_CONFIG.contact)) {
    assert.equal(value, null, `Expected contact.${key} to be null until confirmed`);
  }
  assert.equal(COMPANY_CONFIG.legal.foundingYear, null);
  assert.equal(COMPANY_CONFIG.legal.businessRegistration, null);

  const socialKeys = COMPANY_CONFIG.socialLinks.map((link) => link.key);
  assert.deepEqual(socialKeys, ['linkedin', 'instagram', 'facebook', 'github', 'youtube', 'x']);
  for (const link of COMPANY_CONFIG.socialLinks) {
    assert.equal(link.url, null, `Expected social link ${link.label} to be null until confirmed`);
  }

  assert.deepEqual(getActiveSocialLinks(COMPANY_CONFIG), []);
  assert.deepEqual(getConfiguredContactChannels(COMPANY_CONFIG), []);
  assert.equal(hasDirectContactInfo(COMPANY_CONFIG), false);
});

test('conditional helpers expose optional contact channels and socials only when populated', () => {
  const populated: CompanyConfig = {
    ...COMPANY_CONFIG,
    contact: {
      mainEmail: 'hello@erertech.dev',
      salesEmail: 'sales@erertech.dev',
      supportEmail: 'support@erertech.dev',
      careersEmail: 'careers@erertech.dev',
      securityContact: 'security@erertech.dev',
      phone: '+251 11 000 0000',
      whatsapp: '+251 91 000 0000',
      officeAddress: 'Bole Sub-City, Addis Ababa, Ethiopia',
      googleMapsUrl: 'https://maps.google.com/?q=Addis+Ababa',
      workingHours: 'Mon–Fri, 08:30–17:30 EAT',
    },
    legal: {
      foundingYear: 2024,
      businessRegistration: 'ET-REG-000000',
    },
    socialLinks: COMPANY_CONFIG.socialLinks.map((link) =>
      link.key === 'github'
        ? { ...link, url: 'https://github.com/erertech' }
        : link.key === 'linkedin'
          ? { ...link, url: 'not-a-valid-url' }
          : link,
    ),
  };

  assert.equal(hasDirectContactInfo(populated), true);

  const activeSocials = getActiveSocialLinks(populated);
  assert.deepEqual(activeSocials, [
    { key: 'github', label: 'GitHub', url: 'https://github.com/erertech' },
  ]);

  const channels = getConfiguredContactChannels(populated);
  assert.equal(channels.length, 8);
  assert.equal(channels.find((c) => c.key === 'mainEmail')?.href, 'mailto:hello@erertech.dev');
  assert.equal(channels.find((c) => c.key === 'phone')?.href, 'tel:+251110000000');
  assert.equal(
    channels.find((c) => c.key === 'whatsapp')?.href,
    'https://wa.me/251910000000',
  );
  assert.equal(
    channels.find((c) => c.key === 'officeAddress')?.secondaryLink?.href,
    'https://maps.google.com/?q=Addis+Ababa',
  );
  assert.equal(getCopyrightYearRange(2026, populated), '2024–2026');
  assert.equal(getCopyrightYearRange(2026, COMPANY_CONFIG), '2026');
});

test('phone and WhatsApp URL formatters sanitize input safely', () => {
  assert.equal(getTelHref('+251 (11) 123-4567'), 'tel:+251111234567');
  assert.equal(getTelHref('   '), null);
  assert.equal(getWhatsAppUrl('+251 911 223 344'), 'https://wa.me/251911223344');
  assert.equal(
    getWhatsAppUrl('https://wa.me/251911223344'),
    'https://wa.me/251911223344',
  );
  assert.equal(getWhatsAppUrl(null), null);
});
