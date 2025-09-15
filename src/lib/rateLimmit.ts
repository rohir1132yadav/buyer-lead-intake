// very simple in-memory rate limiter for demo only
const map = new Map<string, { count: number; reset: number }>();

export function checkRateLimit(key: string, limit = 10, windowMs = 60 * 60 * 1000) {
  const now = Date.now();
  const entry = map.get(key);
  if (!entry || entry.reset < now) {
    map.set(key, { count: 1, reset: now + windowMs });
    return { ok: true, remaining: limit - 1, reset: Date.now() + windowMs };
  }
  if (entry.count >= limit) return { ok: false, remaining: 0, reset: entry.reset };
  entry.count++;
  return { ok: true, remaining: limit - entry.count, reset: entry.reset };
}
