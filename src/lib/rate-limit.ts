/**
 * Tiny in-memory token-bucket rate limiter.
 *
 * For single-instance / dev / preview deployments. On multi-instance hosting
 * (e.g. Vercel serverless across regions) swap with Upstash Redis or similar.
 */

type Bucket = { tokens: number; updatedAt: number };

const buckets = new Map<string, Bucket>();

/**
 * Refill tokens at `refillPerSec` up to `capacity`. Returns `{ ok, retryAfter }`.
 * Identifier should uniquely scope per-IP / per-user.
 */
export function rateLimit(
  identifier: string,
  capacity = 10,
  refillPerSec = 0.2 // 1 token every 5 s → 12 / min
): { ok: boolean; retryAfter: number } {
  const now = Date.now();
  const existing = buckets.get(identifier);

  if (!existing) {
    buckets.set(identifier, { tokens: capacity - 1, updatedAt: now });
    return { ok: true, retryAfter: 0 };
  }

  const elapsedSec = (now - existing.updatedAt) / 1000;
  const refilled = Math.min(capacity, existing.tokens + elapsedSec * refillPerSec);

  if (refilled < 1) {
    const retryAfter = Math.ceil((1 - refilled) / refillPerSec);
    existing.tokens = refilled;
    existing.updatedAt = now;
    return { ok: false, retryAfter };
  }

  existing.tokens = refilled - 1;
  existing.updatedAt = now;
  return { ok: true, retryAfter: 0 };
}

/** Best-effort identifier from a Request (proxy headers, falls back to "anon"). */
export function clientIdentifier(request: Request): string {
  const headers = request.headers;
  const fwd = headers.get('x-forwarded-for');
  if (fwd) return fwd.split(',')[0].trim();
  const real = headers.get('x-real-ip');
  if (real) return real.trim();
  return 'anon';
}

/** Periodic cleanup so the map doesn't grow forever in a long-running process. */
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now();
    for (const [k, v] of buckets) {
      if (now - v.updatedAt > 10 * 60 * 1000) buckets.delete(k);
    }
  }, 5 * 60 * 1000).unref?.();
}
