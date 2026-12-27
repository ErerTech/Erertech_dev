import crypto from 'node:crypto';
import { createServer as createHttpServer } from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import dotenv from 'dotenv';
import {
  cleanSingleLine,
  sanitizeContactPayload,
  sanitizeProjectInquiryPayload,
  validateContactForm,
  validateProjectInquiry,
} from './src/lib/validation.ts';
import { buildInquiryEmail } from './src/server/emailTemplate.ts';
import {
  DuplicateSubmissionGuard,
  SlidingWindowRateLimiter,
  detectSpamSubmission,
  getEmailDeliveryConfig,
  sendNotificationViaResend,
} from './src/server/inquiryService.ts';
import {
  buildRobotsTxt,
  buildSitemapXml,
  injectSeoIntoHtml,
  resolveRouteSeo,
} from './src/seo/routeMeta.ts';
import type { InquiryApiResponse } from './src/types/index.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Sliding-window per-IP rate limiter (6 submissions per 15 minutes per IP)
const inquiryRateLimiter = new SlidingWindowRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 6,
});

// Duplicate submission guard (tracks opaque SHA-256 fingerprints only — zero PII stored)
const duplicateGuard = new DuplicateSubmissionGuard({
  ttlMs: 10 * 60 * 1000,
});

function getClientIp(req: express.Request): string {
  return req.ip || req.socket.remoteAddress || 'unknown';
}

function generateReferenceId(prefix: string): string {
  return `${prefix}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
}

function logInquiryEvent(fields: {
  type: 'contact' | 'project_inquiry';
  outcome: string;
  referenceId?: string;
  httpStatus?: number;
}) {
  const parts = [`[inquiry]`, `type=${fields.type}`, `outcome=${fields.outcome}`];
  if (fields.referenceId) parts.push(`ref=${fields.referenceId}`);
  if (fields.httpStatus) parts.push(`http=${fields.httpStatus}`);
  console.info(parts.join(' '));
}

function normalizeSubmissionKey(raw: unknown, scope: string): string {
  const clean = cleanSingleLine(raw, 80);
  if (clean.length < 8) return '';
  return DuplicateSubmissionGuard.computeFingerprint([scope, 'submission_id', clean]);
}

async function handleContactSubmission(req: express.Request, res: express.Response) {
  const config = getEmailDeliveryConfig();

  if (!req.is('application/json')) {
    const response: InquiryApiResponse = {
      ok: false,
      status: 'validation_error',
      deliveryConfigured: config.configured,
      message: 'Content-Type must be application/json.',
    };
    return res.status(415).json(response);
  }

  const rate = inquiryRateLimiter.check(getClientIp(req));
  if (!rate.allowed) {
    res.setHeader('Retry-After', String(rate.retryAfterSeconds));
    logInquiryEvent({ type: 'contact', outcome: 'rate_limited', httpStatus: 429 });
    const response: InquiryApiResponse = {
      ok: false,
      status: 'rate_limited',
      deliveryConfigured: config.configured,
      retryAfterSeconds: rate.retryAfterSeconds,
      message: 'Too many requests from this connection. Please wait a few minutes and try again.',
    };
    return res.status(429).json(response);
  }

  const body =
    req.body && typeof req.body === 'object' && !Array.isArray(req.body)
      ? (req.body as Record<string, unknown>)
      : {};

  const spam = detectSpamSubmission({
    website: body.website,
    startedAt: body.startedAt,
    textFields: [typeof body.message === 'string' ? body.message : ''],
  });
  if (spam.isSpam) {
    logInquiryEvent({ type: 'contact', outcome: `spam_${spam.reason}`, httpStatus: 400 });
    const response: InquiryApiResponse = {
      ok: false,
      status: 'error',
      deliveryConfigured: config.configured,
      message: 'Submission could not be processed. Please review your entry and try again.',
    };
    return res.status(400).json(response);
  }

  const validation = validateContactForm(body);
  if (!validation.valid) {
    const response: InquiryApiResponse = {
      ok: false,
      status: 'validation_error',
      deliveryConfigured: config.configured,
      message: 'Please review the highlighted fields and try again.',
      errors: validation.errors,
    };
    return res.status(400).json(response);
  }

  const sanitized = sanitizeContactPayload(body);

  const dedupKeys = [
    normalizeSubmissionKey(body.submissionId, 'contact'),
    DuplicateSubmissionGuard.computeFingerprint([
      'contact',
      sanitized.email,
      sanitized.service,
      sanitized.message,
    ]),
  ].filter(Boolean);

  if (!duplicateGuard.tryAcquire(dedupKeys)) {
    logInquiryEvent({ type: 'contact', outcome: 'duplicate', httpStatus: 409 });
    const response: InquiryApiResponse = {
      ok: false,
      status: 'duplicate',
      deliveryConfigured: config.configured,
      message:
        'An identical message was already submitted moments ago. If you need to add details, please update your message before sending again.',
    };
    return res.status(409).json(response);
  }

  if (!config.configured) {
    duplicateGuard.releaseWithoutAccept(dedupKeys);
    logInquiryEvent({ type: 'contact', outcome: 'service_unavailable', httpStatus: 503 });
    const response: InquiryApiResponse = {
      ok: false,
      status: 'not_configured',
      deliveryConfigured: false,
      message:
        'Contact form email delivery is currently unavailable because server email credentials are not configured in this environment. Your message was not sent.',
    };
    return res.status(503).json(response);
  }

  const referenceId = generateReferenceId('ER-CNT');
  const emailPayload = buildInquiryEmail({
    inquiryType: 'Contact Inquiry',
    referenceId,
    submittedAt: new Date(),
    customerName: sanitized.fullName,
    email: sanitized.email,
    company: sanitized.company || undefined,
    phone: sanitized.phone || undefined,
    requestedServices: sanitized.service ? [sanitized.service] : undefined,
    projectDetails: sanitized.message,
  });

  const idempotencyKey =
    cleanSingleLine(body.submissionId, 80) || referenceId;

  const delivery = await sendNotificationViaResend({
    config,
    email: emailPayload,
    replyTo: sanitized.email,
    idempotencyKey,
  });

  if (!delivery.delivered) {
    duplicateGuard.releaseWithoutAccept(dedupKeys);
    logInquiryEvent({
      type: 'contact',
      outcome: 'delivery_failed',
      referenceId,
      httpStatus: delivery.httpStatus ?? 502,
    });
    const response: InquiryApiResponse = {
      ok: false,
      status: 'error',
      deliveryConfigured: true,
      referenceId,
      message:
        delivery.errorMessage ||
        'We could not deliver your message right now. Please try again shortly.',
    };
    return res.status(502).json(response);
  }

  duplicateGuard.markAccepted(dedupKeys);
  logInquiryEvent({ type: 'contact', outcome: 'delivered', referenceId, httpStatus: 200 });

  const response: InquiryApiResponse = {
    ok: true,
    status: 'delivered',
    deliveryConfigured: true,
    referenceId,
    message: 'Your message has been delivered to ErerTech. We will respond using the email address you provided.',
  };
  return res.status(200).json(response);
}

async function handleProjectInquirySubmission(req: express.Request, res: express.Response) {
  const config = getEmailDeliveryConfig();

  if (!req.is('application/json')) {
    const response: InquiryApiResponse = {
      ok: false,
      status: 'validation_error',
      deliveryConfigured: config.configured,
      message: 'Content-Type must be application/json.',
    };
    return res.status(415).json(response);
  }

  const rate = inquiryRateLimiter.check(getClientIp(req));
  if (!rate.allowed) {
    res.setHeader('Retry-After', String(rate.retryAfterSeconds));
    logInquiryEvent({ type: 'project_inquiry', outcome: 'rate_limited', httpStatus: 429 });
    const response: InquiryApiResponse = {
      ok: false,
      status: 'rate_limited',
      deliveryConfigured: config.configured,
      retryAfterSeconds: rate.retryAfterSeconds,
      message: 'Too many requests from this connection. Please wait a few minutes and try again.',
    };
    return res.status(429).json(response);
  }

  const body =
    req.body && typeof req.body === 'object' && !Array.isArray(req.body)
      ? (req.body as Record<string, unknown>)
      : {};

  const spam = detectSpamSubmission({
    website: body.website,
    startedAt: body.startedAt,
    textFields: [
      typeof body.description === 'string' ? body.description : '',
      typeof body.goals === 'string' ? body.goals : '',
    ],
  });
  if (spam.isSpam) {
    logInquiryEvent({
      type: 'project_inquiry',
      outcome: `spam_${spam.reason}`,
      httpStatus: 400,
    });
    const response: InquiryApiResponse = {
      ok: false,
      status: 'error',
      deliveryConfigured: config.configured,
      message: 'Project inquiry could not be processed. Please review your entry and try again.',
    };
    return res.status(400).json(response);
  }

  const validation = validateProjectInquiry(body);
  if (!validation.valid) {
    const response: InquiryApiResponse = {
      ok: false,
      status: 'validation_error',
      deliveryConfigured: config.configured,
      message: 'Some project inquiry fields require attention.',
      errors: validation.errors,
    };
    return res.status(400).json(response);
  }

  const sanitized = sanitizeProjectInquiryPayload(body);

  const dedupKeys = [
    normalizeSubmissionKey(body.submissionId, 'project_inquiry'),
    DuplicateSubmissionGuard.computeFingerprint([
      'project_inquiry',
      sanitized.email,
      sanitized.projectTitle,
      sanitized.description,
    ]),
  ].filter(Boolean);

  if (!duplicateGuard.tryAcquire(dedupKeys)) {
    logInquiryEvent({ type: 'project_inquiry', outcome: 'duplicate', httpStatus: 409 });
    const response: InquiryApiResponse = {
      ok: false,
      status: 'duplicate',
      deliveryConfigured: config.configured,
      message:
        'This project inquiry was already submitted moments ago. To share additional scope details, update your brief before submitting again.',
    };
    return res.status(409).json(response);
  }

  if (!config.configured) {
    duplicateGuard.releaseWithoutAccept(dedupKeys);
    logInquiryEvent({
      type: 'project_inquiry',
      outcome: 'service_unavailable',
      httpStatus: 503,
    });
    const response: InquiryApiResponse = {
      ok: false,
      status: 'not_configured',
      deliveryConfigured: false,
      message:
        'Project inquiry email delivery is currently unavailable because server email credentials are not configured in this environment. Your brief was not sent.',
    };
    return res.status(503).json(response);
  }

  const referenceId = generateReferenceId('ER-PRJ');
  const budgetSummary = sanitized.budgetRange
    ? `${sanitized.budgetRange} (${sanitized.currency})`
    : undefined;

  const emailPayload = buildInquiryEmail({
    inquiryType: 'Project Inquiry',
    referenceId,
    submittedAt: new Date(),
    customerName: sanitized.fullName,
    email: sanitized.email,
    company: sanitized.company || undefined,
    phone: sanitized.phone || undefined,
    requestedServices: sanitized.services,
    projectTitle: sanitized.projectTitle,
    projectDetails: sanitized.description,
    projectGoals: sanitized.goals || undefined,
    budget: budgetSummary,
    timeline: sanitized.timeline || undefined,
  });

  const idempotencyKey =
    cleanSingleLine(body.submissionId, 80) || referenceId;

  const delivery = await sendNotificationViaResend({
    config,
    email: emailPayload,
    replyTo: sanitized.email,
    idempotencyKey,
  });

  if (!delivery.delivered) {
    duplicateGuard.releaseWithoutAccept(dedupKeys);
    logInquiryEvent({
      type: 'project_inquiry',
      outcome: 'delivery_failed',
      referenceId,
      httpStatus: delivery.httpStatus ?? 502,
    });
    const response: InquiryApiResponse = {
      ok: false,
      status: 'error',
      deliveryConfigured: true,
      referenceId,
      message:
        delivery.errorMessage ||
        'Project brief delivery failed right now. Please try again shortly.',
    };
    return res.status(502).json(response);
  }

  duplicateGuard.markAccepted(dedupKeys);
  logInquiryEvent({
    type: 'project_inquiry',
    outcome: 'delivered',
    referenceId,
    httpStatus: 200,
  });

  const response: InquiryApiResponse = {
    ok: true,
    status: 'delivered',
    deliveryConfigured: true,
    referenceId,
    message:
      'Your project inquiry has been delivered to ErerTech. Our team will review your brief and respond directly by email.',
  };
  return res.status(200).json(response);
}

async function startServer() {
  const app = express();
  const httpServer = createHttpServer(app);
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Strict request body size limit for JSON API submissions
  app.use(express.json({ limit: '24kb' }));

  // Handle oversized payloads & malformed JSON cleanly as JSON
  app.use(
    (
      err: Error & { type?: string; status?: number },
      req: express.Request,
      res: express.Response,
      next: express.NextFunction,
    ) => {
      if (!req.path.startsWith('/api/')) {
        return next(err);
      }
      const deliveryConfigured = getEmailDeliveryConfig().configured;
      if (err.type === 'entity.too.large' || err.status === 413) {
        const response: InquiryApiResponse = {
          ok: false,
          status: 'error',
          deliveryConfigured,
          message: 'Request payload is too large. Please shorten your submission and try again.',
        };
        return res.status(413).json(response);
      }
      if (err instanceof SyntaxError || err.type === 'entity.parse.failed') {
        const response: InquiryApiResponse = {
          ok: false,
          status: 'validation_error',
          deliveryConfigured,
          message: 'Invalid JSON request body.',
        };
        return res.status(400).json(response);
      }
      return next(err);
    },
  );

  app.get('/api/health', (_req, res) => {
    const config = getEmailDeliveryConfig();
    res.json({
      ok: true,
      deliveryConfigured: config.configured,
      timezone: 'Africa/Addis_Ababa',
    });
  });

  app.post('/api/contact', handleContactSubmission);
  app.post('/api/project-inquiry', handleProjectInquirySubmission);
  app.post('/api/start-project', handleProjectInquirySubmission);

  app.all('/api/*', (_req, res) => {
    const config = getEmailDeliveryConfig();
    return res.status(404).json({
      ok: false,
      status: 'error',
      deliveryConfigured: config.configured,
      message: 'API endpoint not found.',
    });
  });

  app.get('/robots.txt', (_req, res) => {
    res
      .status(200)
      .setHeader('Cache-Control', 'public, max-age=3600')
      .type('text/plain; charset=utf-8')
      .send(buildRobotsTxt());
  });

  app.get('/sitemap.xml', (_req, res) => {
    res
      .status(200)
      .setHeader('Cache-Control', 'public, max-age=3600')
      .type('application/xml; charset=utf-8')
      .send(buildSitemapXml());
  });

  const hasStaticFileExtension = (pathname: string) =>
    /\.[a-zA-Z0-9]{1,8}$/.test(pathname);

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        // Arena exposes the app as one preview origin. Attach HMR to the same
        // HTTP server instead of Vite's separate middleware-mode port (24678).
        ws: { server: httpServer },
      },
      appType: 'custom',
    });
    app.use(vite.middlewares);

    app.get('*', async (req, res, next) => {
      if (hasStaticFileExtension(req.path)) {
        return res.status(404).type('text/plain; charset=utf-8').send('Not Found');
      }
      try {
        const indexPath = path.resolve(__dirname, 'index.html');
        const template = fs.readFileSync(indexPath, 'utf-8');
        const seo = resolveRouteSeo(req.path);
        const withSeo = injectSeoIntoHtml(template, seo, {
          googleSiteVerification: process.env.GOOGLE_SITE_VERIFICATION,
        });
        const transformed = await vite.transformIndexHtml(req.originalUrl, withSeo);
        return res
          .status(seo.isNotFound ? 404 : 200)
          .type('text/html; charset=utf-8')
          .send(transformed);
      } catch (err) {
        if (err instanceof Error) {
          vite.ssrFixStacktrace(err);
        }
        return next(err);
      }
    });
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir, { index: false }));
    app.get('*', (req, res) => {
      if (hasStaticFileExtension(req.path)) {
        return res.status(404).type('text/plain; charset=utf-8').send('Not Found');
      }
      const indexHtmlPath = path.join(distDir, 'index.html');
      if (!fs.existsSync(indexHtmlPath)) {
        return res.status(404).send('Build output not found.');
      }
      const template = fs.readFileSync(indexHtmlPath, 'utf-8');
      const seo = resolveRouteSeo(req.path);
      const html = injectSeoIntoHtml(template, seo, {
        googleSiteVerification: process.env.GOOGLE_SITE_VERIFICATION,
      });
      return res
        .status(seo.isNotFound ? 404 : 200)
        .type('text/html; charset=utf-8')
        .send(html);
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.info(`ErerTech server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start ErerTech server:', err instanceof Error ? err.message : 'Unknown error');
  process.exit(1);
});
