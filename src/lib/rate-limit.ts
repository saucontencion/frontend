type RateLimitEntry = {
  count: number;
  resetAt: number;
};

export type RateLimitResult = {
  ok: boolean;
  remaining: number;
  retryAfterSeconds: number;
};

// Limiter en memoria (ventana fija). Suficiente para una sola instancia;
// en serverless cada instancia tiene su propio contador.
const store = new Map<string, RateLimitEntry>();

const MAX_ENTRIES = 10_000;

export function getClientIp(req: Request) {
  const forwardedFor = req.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const first = forwardedFor.split(",")[0]?.trim();
    if (first) return first;
  }
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}

export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number,
  now = Date.now()
): RateLimitResult {
  if (store.size > MAX_ENTRIES) {
    for (const [storedKey, entry] of store) {
      if (entry.resetAt <= now) {
        store.delete(storedKey);
      }
    }
  }

  const entry = store.get(key);

  if (!entry || entry.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, remaining: Math.max(0, limit - 1), retryAfterSeconds: 0 };
  }

  if (entry.count >= limit) {
    return {
      ok: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }

  entry.count += 1;
  return {
    ok: true,
    remaining: Math.max(0, limit - entry.count),
    retryAfterSeconds: 0,
  };
}
