// Fixed-window-per-key limiter kept in memory. Good enough for a single server process;
// behind several instances or serverless, move the counters to Redis or the database.

type Bucket = { hits: number[] };

const globalForLimits = globalThis as unknown as { jkRateLimits?: Map<string, Bucket> };
const buckets = (globalForLimits.jkRateLimits ??= new Map<string, Bucket>());

export type RateLimitResult = { allowed: boolean; retryAfterSeconds: number };

/** Checks the limit without recording a hit. */
export function checkRateLimit(key: string, limit: number, windowMs: number, now = Date.now()): RateLimitResult {
  const bucket = buckets.get(key);
  const recent = bucket ? bucket.hits.filter((t) => now - t < windowMs) : [];
  if (bucket) bucket.hits = recent;
  if (recent.length < limit) return { allowed: true, retryAfterSeconds: 0 };
  const retryAfterMs = windowMs - (now - recent[0]);
  return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil(retryAfterMs / 1000)) };
}

export function recordHit(key: string, now = Date.now()) {
  const bucket = buckets.get(key) ?? { hits: [] };
  bucket.hits.push(now);
  buckets.set(key, bucket);
}

export function clientIp(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}
