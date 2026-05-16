// In-memory token bucket per IP. Sufficient for MVP single-instance.

interface Bucket {
  tokens: number;
  updatedAt: number;
}

const BUCKETS = new Map<string, Bucket>();

export interface RateLimitResult {
  ok: boolean;
  remaining: number;
  resetMs: number;
}

export function rateLimit(
  ip: string,
  capacity: number,
  refillMs: number,
): RateLimitResult {
  if (process.env.RATE_LIMIT_DISABLED === "true") {
    return { ok: true, remaining: capacity, resetMs: 0 };
  }
  const now = Date.now();
  const bucket = BUCKETS.get(ip) ?? { tokens: capacity, updatedAt: now };
  const elapsed = now - bucket.updatedAt;
  const refill = Math.floor((elapsed / refillMs) * capacity);
  const tokens = Math.min(capacity, bucket.tokens + Math.max(refill, 0));
  if (tokens <= 0) {
    BUCKETS.set(ip, { tokens, updatedAt: bucket.updatedAt });
    return {
      ok: false,
      remaining: 0,
      resetMs: refillMs - (elapsed % refillMs),
    };
  }
  const next: Bucket = {
    tokens: tokens - 1,
    updatedAt: refill > 0 ? now : bucket.updatedAt,
  };
  BUCKETS.set(ip, next);
  return { ok: true, remaining: next.tokens, resetMs: 0 };
}

export function ipFromHeaders(headers: Headers): string {
  const xff = headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  return headers.get("x-real-ip") ?? "unknown";
}
