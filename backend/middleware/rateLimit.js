/**
 * Lightweight, memory-bounded sliding-window rate limiter middleware.
 * Protects public guest-ordering and phone-lookup endpoints from spam and enumeration.
 */
export function createRateLimiter({
  windowMs = 60_000,
  maxRequests = 30,
  keyPrefix = 'api',
  message = 'Too many requests. Please wait a moment and try again.',
} = {}) {
  const hits = new Map();
  let lastSweep = Date.now();

  function sweepExpired(now) {
    if (now - lastSweep < windowMs && hits.size < 2000) {
      return;
    }
    lastSweep = now;
    const cutoff = now - windowMs;
    for (const [key, timestamps] of hits.entries()) {
      const active = timestamps.filter((ts) => ts > cutoff);
      if (active.length === 0) {
        hits.delete(key);
      } else {
        hits.set(key, active);
      }
    }
  }

  return function rateLimitMiddleware(req, res, next) {
    const now = Date.now();
    sweepExpired(now);

    const clientIp = (req.ip || req.socket?.remoteAddress || 'unknown').trim();
    const bucketKey = `${keyPrefix}:${clientIp}`;
    const cutoff = now - windowMs;

    const existing = hits.get(bucketKey) ?? [];
    const recent = existing.filter((ts) => ts > cutoff);

    if (recent.length >= maxRequests) {
      const oldestInWindow = recent[0];
      const retryAfterSeconds = Math.max(1, Math.ceil((oldestInWindow + windowMs - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSeconds));
      res.status(429).json({ error: message });
      return;
    }

    recent.push(now);
    hits.set(bucketKey, recent);
    next();
  };
}
