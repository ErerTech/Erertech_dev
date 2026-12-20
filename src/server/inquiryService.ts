import crypto from 'node:crypto';
import { cleanSingleLine, countUrls, isValidEmail } from '../lib/validation';
import type { BuiltNotificationEmail } from './emailTemplate';

export interface EmailDeliveryConfig {
  configured: boolean;
  apiKey: string;
  receiverEmail: string;
  senderEmail: string;
  missingVars: string[];
}

const DISPLAY_SENDER_REGEX = /^[^<>\r\n]{1,80}<\s*([^<>\s@]+@[^<>\s@]+\.[^<>\s@]{2,63})\s*>$/;

export function isValidSenderAddress(sender: string): boolean {
  if (!sender || /[\r\n]/.test(sender)) return false;
  const trimmed = sender.trim();
  if (isValidEmail(trimmed)) return true;
  const match = trimmed.match(DISPLAY_SENDER_REGEX);
  return Boolean(match && isValidEmail(match[1]));
}

export function getEmailDeliveryConfig(
  env: Record<string, string | undefined> = process.env,
): EmailDeliveryConfig {
  const apiKey = (env.RESEND_API_KEY || '').trim();
  const receiverEmail = (env.CONTACT_RECEIVER_EMAIL || '').trim();
  const senderEmail = (env.CONTACT_SENDER_EMAIL || '').trim();

  const missingVars: string[] = [];
  if (!apiKey) missingVars.push('RESEND_API_KEY');
  if (!receiverEmail || !isValidEmail(receiverEmail)) {
    missingVars.push('CONTACT_RECEIVER_EMAIL');
  }
  if (!senderEmail || !isValidSenderAddress(senderEmail)) {
    missingVars.push('CONTACT_SENDER_EMAIL');
  }

  return {
    configured: missingVars.length === 0,
    apiKey,
    receiverEmail,
    senderEmail,
    missingVars,
  };
}

export interface RateLimitDecision {
  allowed: boolean;
  retryAfterSeconds: number;
  remaining: number;
}

export class SlidingWindowRateLimiter {
  private readonly store = new Map<string, number[]>();
  private readonly windowMs: number;
  private readonly maxRequests: number;
  private readonly maxTrackedKeys: number;

  constructor(options?: { windowMs?: number; maxRequests?: number; maxTrackedKeys?: number }) {
    this.windowMs = options?.windowMs ?? 15 * 60 * 1000;
    this.maxRequests = options?.maxRequests ?? 6;
    this.maxTrackedKeys = options?.maxTrackedKeys ?? 2000;
  }

  check(key: string, now = Date.now()): RateLimitDecision {
    const recent = (this.store.get(key) ?? []).filter((ts) => now - ts < this.windowMs);

    if (recent.length >= this.maxRequests) {
      this.store.set(key, recent);
      const oldest = recent[0] ?? now;
      const retryAfterSeconds = Math.max(1, Math.ceil((this.windowMs - (now - oldest)) / 1000));
      return { allowed: false, retryAfterSeconds, remaining: 0 };
    }

    recent.push(now);
    this.store.set(key, recent);

    if (this.store.size > this.maxTrackedKeys) {
      for (const [trackedKey, timestamps] of this.store.entries()) {
        if (timestamps.every((ts) => now - ts >= this.windowMs)) {
          this.store.delete(trackedKey);
        }
      }
    }

    return {
      allowed: true,
      retryAfterSeconds: 0,
      remaining: Math.max(0, this.maxRequests - recent.length),
    };
  }
}

export class DuplicateSubmissionGuard {
  private readonly accepted = new Map<string, number>();
  private readonly inFlight = new Set<string>();
  private readonly ttlMs: number;
  private readonly maxEntries: number;

  constructor(options?: { ttlMs?: number; maxEntries?: number }) {
    this.ttlMs = options?.ttlMs ?? 10 * 60 * 1000;
    this.maxEntries = options?.maxEntries ?? 2000;
  }

  static computeFingerprint(parts: string[]): string {
    const hash = crypto.createHash('sha256');
    for (const part of parts) {
      hash.update(part.trim().toLowerCase());
      hash.update('\u001f');
    }
    return hash.digest('hex');
  }

  private prune(now: number) {
    if (this.accepted.size <= this.maxEntries) return;
    for (const [key, expiresAt] of this.accepted.entries()) {
      if (expiresAt <= now) {
        this.accepted.delete(key);
      }
    }
  }

  tryAcquire(keys: string[], now = Date.now()): boolean {
    const normalized = keys.filter(Boolean);
    for (const key of normalized) {
      if (this.inFlight.has(key)) return false;
      const expiresAt = this.accepted.get(key);
      if (expiresAt && expiresAt > now) return false;
    }
    for (const key of normalized) {
      this.inFlight.add(key);
    }
    return true;
  }

  markAccepted(keys: string[], now = Date.now()) {
    const expiresAt = now + this.ttlMs;
    for (const key of keys.filter(Boolean)) {
      this.inFlight.delete(key);
      this.accepted.set(key, expiresAt);
    }
    this.prune(now);
  }

  releaseWithoutAccept(keys: string[]) {
    for (const key of keys.filter(Boolean)) {
      this.inFlight.delete(key);
    }
  }
}

export interface SpamCheckInput {
  website?: unknown;
  startedAt?: unknown;
  textFields: string[];
  now?: number;
}

export interface SpamCheckResult {
  isSpam: boolean;
  reason?: 'honeypot' | 'too_fast' | 'excessive_links';
}

const MIN_HUMAN_FILL_MS = 1500;
const MAX_ALLOWED_URLS = 5;

export function detectSpamSubmission(input: SpamCheckInput): SpamCheckResult {
  if (cleanSingleLine(input.website, 120).length > 0) {
    return { isSpam: true, reason: 'honeypot' };
  }

  const now = input.now ?? Date.now();
  if (typeof input.startedAt === 'number' && Number.isFinite(input.startedAt)) {
    const elapsed = now - input.startedAt;
    if (elapsed >= 0 && elapsed < MIN_HUMAN_FILL_MS) {
      return { isSpam: true, reason: 'too_fast' };
    }
  }

  const totalUrls = input.textFields.reduce((acc, field) => acc + countUrls(field), 0);
  if (totalUrls > MAX_ALLOWED_URLS) {
    return { isSpam: true, reason: 'excessive_links' };
  }

  return { isSpam: false };
}

export interface ResendDeliveryParams {
  config: EmailDeliveryConfig;
  email: BuiltNotificationEmail;
  replyTo: string;
  idempotencyKey: string;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}

export interface ResendDeliveryResult {
  delivered: boolean;
  providerId?: string;
  httpStatus?: number;
  errorMessage?: string;
}

const RESEND_API_ENDPOINT = 'https://api.resend.com/emails';

export async function sendNotificationViaResend(
  params: ResendDeliveryParams,
): Promise<ResendDeliveryResult> {
  const { config, email, replyTo, idempotencyKey } = params;
  const fetchFn = params.fetchImpl ?? fetch;
  const timeoutMs = params.timeoutMs ?? 10_000;

  if (!config.configured) {
    return {
      delivered: false,
      errorMessage: 'Email delivery service is not configured.',
    };
  }

  const cleanReplyTo = cleanSingleLine(replyTo, 254).toLowerCase();
  if (!isValidEmail(cleanReplyTo)) {
    return {
      delivered: false,
      errorMessage: 'Invalid reply-to email address.',
    };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchFn(RESEND_API_ENDPOINT, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': cleanSingleLine(idempotencyKey, 128),
      },
      body: JSON.stringify({
        from: config.senderEmail,
        to: [config.receiverEmail],
        reply_to: cleanReplyTo,
        subject: email.subject,
        html: email.html,
        text: email.text,
      }),
      signal: controller.signal,
    });

    const data = (await response.json().catch(() => null)) as
      | { id?: string; message?: string }
      | null;

    if (!response.ok || !data?.id) {
      return {
        delivered: false,
        httpStatus: response.status,
        errorMessage:
          'Unable to deliver your message through the email provider right now. Please try again shortly.',
      };
    }

    return {
      delivered: true,
      providerId: data.id,
      httpStatus: response.status,
    };
  } catch {
    return {
      delivered: false,
      errorMessage:
        'The email delivery service timed out or could not be reached. Please try again shortly.',
    };
  } finally {
    clearTimeout(timeout);
  }
}
