import { logWarn } from '../observability.ts';
import { getRedis, resetRedisConnection } from './redis.ts';

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
  remaining: number;
}

interface BucketEntry {
  count: number;
  resetAt: number;
}

// Fixed-window counter shared by every server instance through Redis. INCR and the first PEXPIRE run
// in one Lua script so two instances cannot both start a fresh window on the same key.
const INCREMENT_SCRIPT = [
  "local count = redis.call('INCR', KEYS[1])",
  "if count == 1 then redis.call('PEXPIRE', KEYS[1], ARGV[1]) end",
  "local ttl = redis.call('PTTL', KEYS[1])",
  'return {count, ttl}',
].join('\n');

// After a Redis failure, skip Redis for this long so requests use the in-memory window at once.
const REDIS_RETRY_COOLDOWN_MS = 15_000;
let redisOutage: { url: string; until: number } | null = null;

// Returns the remaining block time in ms, or 0 when the caller may start a new cooldown window.
const COOLDOWN_SCRIPT = [
  "local ttl = redis.call('PTTL', KEYS[1])",
  'if ttl > 0 then return ttl end',
  "redis.call('SET', KEYS[1], '1', 'PX', ARGV[1])",
  'return 0',
].join('\n');

const REVIEW_LOCK_TTL_MS = 120_000;

function markRedisOutage(url: string, error: unknown, namespace: string): void {
  redisOutage = { url, until: Date.now() + REDIS_RETRY_COOLDOWN_MS };
  resetRedisConnection();
  logWarn('rate_limit.redis_failed', { namespace, message: errorMessage(error) });
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export class SlidingWindowRateLimiter {
  private readonly buckets = new Map<string, BucketEntry>();

  constructor(
    private readonly maxRequests: number,
    private readonly windowMs: number,
    private readonly namespace = 'default'
  ) {}

  // Uses the shared Redis counter when REDIS_URL is configured, and the in-memory window otherwise.
  // Any Redis failure (down, slow, error reply) falls back to memory and pauses Redis retries for a
  // short cooldown, so a blocked request still gets its normal 429 instead of a 500 or a long hang.
  async consume(key: string): Promise<RateLimitResult> {
    const rawUrl = process.env.REDIS_URL?.trim();
    const coolingDown = redisOutage !== null && redisOutage.url === rawUrl && Date.now() < redisOutage.until;
    if (rawUrl && !coolingDown) {
      try {
        const redis = getRedis();
        if (redis) {
          const reply = await redis.eval(
            INCREMENT_SCRIPT,
            [`folioqr:rl:${this.namespace}:${key}`],
            [String(this.windowMs)]
          );
          if (Array.isArray(reply) && reply.length === 2) {
            const count = Number(reply[0]);
            const ttlMs = Number(reply[1]);
            if (Number.isFinite(count) && Number.isFinite(ttlMs)) {
              if (count <= this.maxRequests) {
                return { allowed: true, retryAfterSeconds: 0, remaining: Math.max(0, this.maxRequests - count) };
              }
              return {
                allowed: false,
                retryAfterSeconds: Math.max(1, Math.ceil((ttlMs > 0 ? ttlMs : this.windowMs) / 1000)),
                remaining: 0,
              };
            }
          }
        }
      } catch (error) {
        markRedisOutage(rawUrl, error, this.namespace);
      }
    }
    return this.consumeInMemory(key);
  }

  private consumeInMemory(key: string): RateLimitResult {
    const now = Date.now();
    const existing = this.buckets.get(key);

    if (!existing || existing.resetAt <= now) {
      this.buckets.set(key, { count: 1, resetAt: now + this.windowMs });
      if (this.buckets.size > 5000) {
        this.prune(now);
      }
      return {
        allowed: true,
        retryAfterSeconds: 0,
        remaining: Math.max(0, this.maxRequests - 1),
      };
    }

    if (existing.count >= this.maxRequests) {
      return {
        allowed: false,
        retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
        remaining: 0,
      };
    }

    existing.count += 1;
    return {
      allowed: true,
      retryAfterSeconds: 0,
      remaining: Math.max(0, this.maxRequests - existing.count),
    };
  }

  private prune(now: number): void {
    for (const [k, v] of this.buckets.entries()) {
      if (v.resetAt <= now) {
        this.buckets.delete(k);
      }
    }
  }
}

export const activationRateLimiter = new SlidingWindowRateLimiter(10, 15 * 60 * 1000, 'activation');
export const qrCreationRateLimiter = new SlidingWindowRateLimiter(60, 10 * 60 * 1000, 'qr_create');
export const batchCreationRateLimiter = new SlidingWindowRateLimiter(15, 10 * 60 * 1000, 'batch_create');

// AI Review Assistant & Smart Hub click burst rate limiters
export const reviewIpRateLimiter = new SlidingWindowRateLimiter(18, 15 * 60 * 1000, 'review_ip');
export const reviewSessionWindowLimiter = new SlidingWindowRateLimiter(3, 30 * 60 * 1000, 'review_session');
export const hubClickRateLimiter = new SlidingWindowRateLimiter(120, 5 * 60 * 1000, 'hub_click');

const sessionCooldowns = new Map<string, number>();
const activeSessionJobs = new Set<string>();
const globalConcurrentLimit = 25;

// One draft per session per cooldown, shared across instances through Redis when configured.
export async function checkAndStartSessionCooldown(
  sessionId: string,
  cooldownMs = 10_000
): Promise<{ allowed: boolean; retryAfterSeconds: number }> {
  const redis = getRedis();
  if (redis) {
    try {
      const remainingMs = Number(
        await redis.eval(COOLDOWN_SCRIPT, [`folioqr:cooldown:${sessionId}`], [String(cooldownMs)])
      );
      if (Number.isFinite(remainingMs)) {
        if (remainingMs > 0) {
          return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil(remainingMs / 1000)) };
        }
        return { allowed: true, retryAfterSeconds: 0 };
      }
    } catch (error) {
      logWarn('rate_limit.redis_failed', { namespace: 'cooldown', message: errorMessage(error) });
    }
  }

  const now = Date.now();
  const nextAllowed = sessionCooldowns.get(sessionId) ?? 0;
  if (nextAllowed > now) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((nextAllowed - now) / 1000)),
    };
  }
  sessionCooldowns.set(sessionId, now + cooldownMs);
  if (sessionCooldowns.size > 5000) {
    for (const [key, expires] of sessionCooldowns.entries()) {
      if (expires <= now) sessionCooldowns.delete(key);
    }
  }
  return { allowed: true, retryAfterSeconds: 0 };
}

export async function acquireReviewSessionLock(sessionId: string): Promise<{ allowed: boolean; reason?: string }> {
  if (activeSessionJobs.has(sessionId)) {
    return { allowed: false, reason: 'A review draft is already being generated for this session.' };
  }
  if (activeSessionJobs.size >= globalConcurrentLimit) {
    return { allowed: false, reason: 'Review assistant is busy. Please try again in a few seconds.' };
  }
  const redis = getRedis();
  if (redis) {
    try {
      const acquired = await redis.command([
        'SET',
        `folioqr:review_lock:${sessionId}`,
        '1',
        'NX',
        'PX',
        String(REVIEW_LOCK_TTL_MS),
      ]);
      if (acquired !== 'OK') {
        return { allowed: false, reason: 'A review draft is already being generated for this session.' };
      }
    } catch (error) {
      logWarn('rate_limit.redis_failed', { namespace: 'review_lock', message: errorMessage(error) });
    }
  }
  activeSessionJobs.add(sessionId);
  return { allowed: true };
}

export async function releaseReviewSessionLock(sessionId: string): Promise<void> {
  activeSessionJobs.delete(sessionId);
  const redis = getRedis();
  if (redis) {
    try {
      await redis.command(['DEL', `folioqr:review_lock:${sessionId}`]);
    } catch (error) {
      logWarn('rate_limit.redis_failed', { namespace: 'review_lock', message: errorMessage(error) });
    }
  }
}

// Account sign-in & sign-up brute-force limiters
export const loginRateLimiter = new SlidingWindowRateLimiter(10, 15 * 60 * 1000, 'login');
export const signupRateLimiter = new SlidingWindowRateLimiter(10, 60 * 60 * 1000, 'signup');
// Google OAuth initiation and callback, per client IP
export const googleOAuthRateLimiter = new SlidingWindowRateLimiter(20, 15 * 60 * 1000, 'google_oauth');
// Public scan page views, per client IP, to stop scan abuse
export const qrScanRateLimiter = new SlidingWindowRateLimiter(60, 5 * 60 * 1000, 'qr_scan');
// Price requests from the landing page form, per client IP
export const inquiryRateLimiter = new SlidingWindowRateLimiter(5, 15 * 60 * 1000, 'inquiry');
// Password and email changes from the profile screen, per account
export const accountChangeRateLimiter = new SlidingWindowRateLimiter(8, 15 * 60 * 1000, 'account_change');
