import test from 'node:test';
import assert from 'node:assert/strict';
import { buildInquiryEmail, escapeHtml } from './emailTemplate';
import {
  DuplicateSubmissionGuard,
  SlidingWindowRateLimiter,
  detectSpamSubmission,
  getEmailDeliveryConfig,
  sendNotificationViaResend,
} from './inquiryService';

test('getEmailDeliveryConfig requires RESEND_API_KEY, CONTACT_RECEIVER_EMAIL, and CONTACT_SENDER_EMAIL', () => {
  const missingAll = getEmailDeliveryConfig({});
  assert.equal(missingAll.configured, false);
  assert.deepEqual(missingAll.missingVars, [
    'RESEND_API_KEY',
    'CONTACT_RECEIVER_EMAIL',
    'CONTACT_SENDER_EMAIL',
  ]);

  const invalidSender = getEmailDeliveryConfig({
    RESEND_API_KEY: 're_test_key',
    CONTACT_RECEIVER_EMAIL: 'team@erertech.dev',
    CONTACT_SENDER_EMAIL: 'not-an-email',
  });
  assert.equal(invalidSender.configured, false);
  assert.deepEqual(invalidSender.missingVars, ['CONTACT_SENDER_EMAIL']);

  const valid = getEmailDeliveryConfig({
    RESEND_API_KEY: 're_test_key',
    CONTACT_RECEIVER_EMAIL: 'inquiries@erertech.dev',
    CONTACT_SENDER_EMAIL: 'ErerTech Website <no-reply@erertech.dev>',
  });
  assert.equal(valid.configured, true);
  assert.deepEqual(valid.missingVars, []);
});

test('buildInquiryEmail includes only provided fields, escapes HTML, and formats Addis Ababa timestamp', () => {
  const email = buildInquiryEmail({
    inquiryType: 'Contact Inquiry',
    referenceId: 'ER-CNT-1234ABCD',
    submittedAt: new Date('2026-06-15T09:30:00Z'),
    customerName: 'Hanna <script>alert(1)</script>',
    email: 'hanna@example.com',
    requestedServices: ['Cybersecurity'],
    projectDetails: 'Need a security architecture review.\nWith "strict" access controls.',
  });

  assert.ok(email.subject.includes('ER-CNT-1234ABCD'));
  assert.ok(email.html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
  assert.equal(email.html.includes('<script>'), false);
  assert.ok(email.html.includes('12:30:00 EAT'));
  assert.ok(email.html.includes('2026-06-15T09:30:00.000Z'));

  // Optional fields that were not provided must be omitted
  assert.equal(email.html.includes('Company'), false);
  assert.equal(email.html.includes('Phone'), false);
  assert.equal(email.html.includes('Budget'), false);
  assert.equal(email.html.includes('Timeline'), false);
  assert.equal(email.text.includes('Company:'), false);
  assert.equal(email.text.includes('Budget:'), false);
});

test('buildInquiryEmail renders full project inquiry with all provided fields', () => {
  const email = buildInquiryEmail({
    inquiryType: 'Project Inquiry',
    referenceId: 'ER-PRJ-99AA00BB',
    submittedAt: new Date('2026-06-15T12:00:00Z'),
    customerName: 'Dawit Bekele',
    email: 'dawit@example.org',
    company: 'Horn Logistics',
    phone: '+251 11 555 0101',
    requestedServices: ['Software Development', 'Enterprise Systems'],
    projectTitle: 'Fleet Dispatch Platform',
    projectDetails: 'Real-time dispatch and branch inventory platform.',
    projectGoals: 'Consolidate four regional hubs.',
    budget: '$15,000 – $40,000 (USD)',
    timeline: '3 – 6 months',
  });

  assert.ok(email.html.includes('Horn Logistics'));
  assert.ok(email.html.includes('+251 11 555 0101'));
  assert.ok(email.html.includes('Software Development, Enterprise Systems'));
  assert.ok(email.html.includes('Fleet Dispatch Platform'));
  assert.ok(email.html.includes('$15,000 – $40,000 (USD)'));
  assert.ok(email.html.includes('3 – 6 months'));
  assert.ok(email.text.includes('Budget: $15,000 – $40,000 (USD)'));
  assert.equal(escapeHtml(`a & b "c" 'd' <e>`), 'a &amp; b &quot;c&quot; &#39;d&#39; &lt;e&gt;');
});

test('SlidingWindowRateLimiter enforces per-IP limits and resets after window', () => {
  const limiter = new SlidingWindowRateLimiter({ windowMs: 1000, maxRequests: 2 });
  assert.equal(limiter.check('10.0.0.1', 100).allowed, true);
  assert.equal(limiter.check('10.0.0.1', 200).allowed, true);
  const blocked = limiter.check('10.0.0.1', 300);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSeconds >= 1);

  // Different IP is unaffected
  assert.equal(limiter.check('10.0.0.2', 300).allowed, true);
  // Original IP succeeds after window passes
  assert.equal(limiter.check('10.0.0.1', 1200).allowed, true);
});

test('DuplicateSubmissionGuard blocks concurrent and recently accepted duplicates without storing PII', () => {
  const guard = new DuplicateSubmissionGuard({ ttlMs: 5000 });
  const fp = DuplicateSubmissionGuard.computeFingerprint(['contact', 'a@b.com', 'hello']);
  assert.equal(fp.length, 64);
  assert.equal(fp.includes('a@b.com'), false);

  assert.equal(guard.tryAcquire([fp], 1000), true);
  // In-flight duplicate rejected
  assert.equal(guard.tryAcquire([fp], 1001), false);
  guard.markAccepted([fp], 1005);
  // Recently accepted duplicate rejected
  assert.equal(guard.tryAcquire([fp], 2000), false);
  // Allowed again after TTL expires
  assert.equal(guard.tryAcquire([fp], 7000), true);
  // Release on transient delivery failure allows retry
  guard.releaseWithoutAccept([fp]);
  assert.equal(guard.tryAcquire([fp], 7010), true);
});

test('detectSpamSubmission catches honeypot, instant bot submissions, and excessive links', () => {
  assert.deepEqual(
    detectSpamSubmission({ website: 'http://spam.example', textFields: ['Hi there'] }),
    { isSpam: true, reason: 'honeypot' },
  );
  assert.deepEqual(
    detectSpamSubmission({ website: '', startedAt: 1000, now: 1500, textFields: ['Hi'] }),
    { isSpam: true, reason: 'too_fast' },
  );
  assert.deepEqual(
    detectSpamSubmission({
      website: '',
      startedAt: 1000,
      now: 5000,
      textFields: [
        'https://a.com https://b.com https://c.com https://d.com https://e.com https://f.com',
      ],
    }),
    { isSpam: true, reason: 'excessive_links' },
  );
  assert.deepEqual(
    detectSpamSubmission({
      website: '',
      startedAt: 1000,
      now: 5000,
      textFields: ['We need a custom ERP platform. Reference: https://example.org'],
    }),
    { isSpam: false },
  );
});

test('sendNotificationViaResend uses verified sender as from and visitor email strictly as reply_to', async () => {
  const config = getEmailDeliveryConfig({
    RESEND_API_KEY: 're_unit_test_secret',
    CONTACT_RECEIVER_EMAIL: 'inquiries@erertech.dev',
    CONTACT_SENDER_EMAIL: 'ErerTech <no-reply@erertech.dev>',
  });

  const email = buildInquiryEmail({
    inquiryType: 'Contact Inquiry',
    referenceId: 'ER-CNT-TEST0001',
    submittedAt: new Date('2026-06-15T10:00:00Z'),
    customerName: 'Meron',
    email: 'meron@client.org',
    projectDetails: 'Interested in custom software engineering.',
  });

  let capturedUrl = '';
  let capturedInit: RequestInit | undefined;

  const okFetch = (async (url: string | URL | Request, init?: RequestInit) => {
    capturedUrl = String(url);
    capturedInit = init;
    return new Response(JSON.stringify({ id: 're_msg_123' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }) as typeof fetch;

  const result = await sendNotificationViaResend({
    config,
    email,
    replyTo: 'meron@client.org',
    idempotencyKey: 'idem-key-1',
    fetchImpl: okFetch,
  });

  assert.equal(result.delivered, true);
  assert.equal(result.providerId, 're_msg_123');
  assert.equal(capturedUrl, 'https://api.resend.com/emails');

  const headers = capturedInit?.headers as Record<string, string>;
  assert.equal(headers.Authorization, 'Bearer re_unit_test_secret');
  assert.equal(headers['Idempotency-Key'], 'idem-key-1');

  const parsedBody = JSON.parse(String(capturedInit?.body));
  assert.equal(parsedBody.from, 'ErerTech <no-reply@erertech.dev>');
  assert.deepEqual(parsedBody.to, ['inquiries@erertech.dev']);
  assert.equal(parsedBody.reply_to, 'meron@client.org');

  // Verify upstream provider failure never reports delivered=true
  const failFetch = (async () =>
    new Response(JSON.stringify({ message: 'Forbidden' }), { status: 403 })) as typeof fetch;

  const failed = await sendNotificationViaResend({
    config,
    email,
    replyTo: 'meron@client.org',
    idempotencyKey: 'idem-key-2',
    fetchImpl: failFetch,
  });
  assert.equal(failed.delivered, false);
  assert.equal(failed.httpStatus, 403);
});
