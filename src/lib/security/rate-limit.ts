import "server-only";

/**
 * Fixed-window rate limiter.
 *
 * This is process-local and therefore a best-effort guard for a single
 * instance. Production deployments behind multiple instances should back this
 * with a shared store (Redis/Upstash) — the call sites are already isolated
 * behind this module so the implementation can change without touching them.
 */

type Bucket = { count: number; resetAt: number };

const globalForLimiter = globalThis as unknown as { __verszBuckets?: Map<string, Bucket> };

function buckets(): Map<string, Bucket> {
  if (!globalForLimiter.__verszBuckets) {
    globalForLimiter.__verszBuckets = new Map();
  }
  return globalForLimiter.__verszBuckets;
}

export type RateLimitResult = {
  ok: boolean;
  remaining: number;
  retryAfterSeconds: number;
};

export function checkRateLimit(
  key: string,
  options: { limit: number; windowMs: number },
): RateLimitResult {
  const store = buckets();
  const now = Date.now();

  // Opportunistic sweep so a long-lived process does not grow without bound.
  if (store.size > 5000) {
    for (const [bucketKey, bucket] of store) {
      if (bucket.resetAt <= now) store.delete(bucketKey);
    }
  }

  const existing = store.get(key);

  if (!existing || existing.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + options.windowMs });
    return {
      ok: true,
      remaining: options.limit - 1,
      retryAfterSeconds: Math.ceil(options.windowMs / 1000),
    };
  }

  if (existing.count >= options.limit) {
    return {
      ok: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  return {
    ok: true,
    remaining: options.limit - existing.count,
    retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
  };
}

export function rateLimitMessage(result: RateLimitResult): string {
  return `Too many requests. Try again in ${result.retryAfterSeconds} seconds.`;
}
