import { sendJson } from './http.js';

const buckets = new Map();

export function getClientIp(req) {
  const fwd = req.headers?.['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim();
  }
  const realIp = req.headers?.['x-real-ip'];
  if (typeof realIp === 'string' && realIp.trim()) {
    return realIp.trim();
  }
  return req.socket?.remoteAddress || 'local';
}

/**
 * In-memory sliding-window rate limiter for single serverless instance bursts.
 * Pair with Vercel WAF / Upstash Redis for multi-region global rate limits.
 */
export function checkRateLimit(req, res, scope, maxRequests, windowMs) {
  const ip = getClientIp(req);
  const key = `${scope}:${ip}`;
  const now = Date.now();
  const cutoff = now - windowMs;

  const prev = buckets.get(key) || [];
  const active = prev.filter((ts) => ts > cutoff);

  if (active.length >= maxRequests) {
    const retrySec = Math.max(1, Math.ceil((active[0] + windowMs - now) / 1000));
    buckets.set(key, active);
    sendJson(
      res,
      429,
      {
        error: `Too many requests. Please wait ${retrySec}s before trying again.`,
        code: 'RATE_LIMITED',
      },
      { 'Retry-After': String(retrySec) }
    );
    return false;
  }

  active.push(now);
  buckets.set(key, active);
  return true;
}

export function resetRateLimitsForTest() {
  buckets.clear();
}
