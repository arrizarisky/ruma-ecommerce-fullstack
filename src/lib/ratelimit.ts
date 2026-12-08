import 'server-only';
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

export type RateLimitBucket = 'auth' | 'checkout' | 'track' | 'promo';

interface BucketConfig {
  requests: number;
  windowMs: number;
  windowLabel: `${number} m`;
  prefix: string;
}

const BUCKET_CONFIGS: Record<RateLimitBucket, BucketConfig> = {
  auth: {
    requests: 5,
    windowMs: 60_000,
    windowLabel: '1 m',
    prefix: 'ruma:rl:auth',
  },
  checkout: {
    requests: 5,
    windowMs: 60_000,
    windowLabel: '1 m',
    prefix: 'ruma:rl:checkout',
  },
  track: {
    requests: 10,
    windowMs: 60_000,
    windowLabel: '1 m',
    prefix: 'ruma:rl:track',
  },
  promo: {
    requests: 30,
    windowMs: 60_000,
    windowLabel: '1 m',
    prefix: 'ruma:rl:promo',
  },
};

export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  reset: number;
  headers: Record<string, string>;
}

let redisInstance: Redis | null = null;
const limiters: Partial<Record<RateLimitBucket, Ratelimit>> = {};
const ephemeralCache = new Map<string, number>();
const devMemoryStore = new Map<string, number[]>();
let warnedMissingUpstash = false;

function getUpstashRedis(): Redis | null {
  if (redisInstance) return redisInstance;

  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();

  if (!url || !token) {
    return null;
  }

  redisInstance = new Redis({ url, token });
  return redisInstance;
}

function getLimiter(bucket: RateLimitBucket): Ratelimit | null {
  const existing = limiters[bucket];
  if (existing) return existing;

  const redis = getUpstashRedis();
  if (!redis) return null;

  const cfg = BUCKET_CONFIGS[bucket];
  const limiter = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(cfg.requests, cfg.windowLabel),
    prefix: cfg.prefix,
    ephemeralCache,
    analytics: false,
  });

  limiters[bucket] = limiter;
  return limiter;
}

function buildHeaders(
  limit: number,
  remaining: number,
  reset: number,
  success: boolean
): Record<string, string> {
  const headers: Record<string, string> = {
    'X-RateLimit-Limit': String(limit),
    'X-RateLimit-Remaining': String(Math.max(0, remaining)),
    'X-RateLimit-Reset': String(reset),
  };

  if (!success) {
    const retryAfterSeconds = Math.max(1, Math.ceil((reset - Date.now()) / 1000));
    headers['Retry-After'] = String(retryAfterSeconds);
  }

  return headers;
}

function runDevMemoryFallback(
  bucket: RateLimitBucket,
  identifier: string
): RateLimitResult {
  const cfg = BUCKET_CONFIGS[bucket];
  const now = Date.now();
  const key = `${cfg.prefix}:${identifier}`;
  const cutoff = now - cfg.windowMs;
  const timestamps = (devMemoryStore.get(key) ?? []).filter((ts) => ts > cutoff);

  if (timestamps.length >= cfg.requests) {
    const oldest = timestamps[0] ?? now;
    const reset = oldest + cfg.windowMs;
    devMemoryStore.set(key, timestamps);
    return {
      success: false,
      limit: cfg.requests,
      remaining: 0,
      reset,
      headers: buildHeaders(cfg.requests, 0, reset, false),
    };
  }

  timestamps.push(now);
  devMemoryStore.set(key, timestamps);
  const remaining = cfg.requests - timestamps.length;
  const reset = now + cfg.windowMs;
  return {
    success: true,
    limit: cfg.requests,
    remaining,
    reset,
    headers: buildHeaders(cfg.requests, remaining, reset, true),
  };
}

/**
 * Extracts and normalizes client IP address from standard proxy headers.
 * Normalizes IPv6 loopback (`::1` / `::ffff:127.0.0.1`) and missing headers
 * cleanly to `127.0.0.1` for consistent local testing.
 */
export function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  const rawIp =
    forwarded?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip')?.trim() ||
    request.headers.get('cf-connecting-ip')?.trim() ||
    '';

  if (!rawIp || rawIp === '::1' || rawIp === '::ffff:127.0.0.1') {
    return '127.0.0.1';
  }

  return rawIp;
}

/**
 * Enforces sliding-window rate limiting via Upstash Redis.
 * Falls back to an in-memory sliding window in development if Upstash env vars
 * are unset, and fails closed in production if Upstash is unconfigured.
 */
export async function enforceRateLimit(
  bucket: RateLimitBucket,
  identifier: string
): Promise<RateLimitResult> {
  const cfg = BUCKET_CONFIGS[bucket];
  const limiter = getLimiter(bucket);

  if (!limiter) {
    if (process.env.NODE_ENV === 'production') {
      console.error(
        `[ratelimit] Missing UPSTASH_REDIS_REST_URL/TOKEN in production for bucket "${bucket}"`
      );
      const reset = Date.now() + cfg.windowMs;
      return {
        success: false,
        limit: cfg.requests,
        remaining: 0,
        reset,
        headers: buildHeaders(cfg.requests, 0, reset, false),
      };
    }

    if (!warnedMissingUpstash) {
      warnedMissingUpstash = true;
      console.warn(
        '[ratelimit] Upstash env vars missing in dev; using local in-memory sliding window fallback.'
      );
    }
    return runDevMemoryFallback(bucket, identifier);
  }

  try {
    const result = await limiter.limit(identifier);
    return {
      success: result.success,
      limit: result.limit,
      remaining: result.remaining,
      reset: result.reset,
      headers: buildHeaders(
        result.limit,
        result.remaining,
        result.reset,
        result.success
      ),
    };
  } catch (error) {
    console.error(`[ratelimit] Upstash request failed for bucket "${bucket}":`, error);
    return runDevMemoryFallback(bucket, identifier);
  }
}
