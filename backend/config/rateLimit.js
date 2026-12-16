/**
 * Lightweight in-memory sliding-window rate limiter keyed by user ID (or IP).
 * Suitable for protecting expensive endpoints (AI autofill, bulk imports) without extra dependencies.
 */
const createRateLimiter = ({ windowMs = 60_000, max = 20, message = 'Too many requests, please try again later' } = {}) => {
  const hits = new Map();
  const MAX_TRACKED_KEYS = 10_000;

  return (req, res, next) => {
    const key = req.user?._id ? String(req.user._id) : req.ip || 'anonymous';
    const now = Date.now();
    const cutoff = now - windowMs;

    if (hits.size > MAX_TRACKED_KEYS) {
      for (const [k, timestamps] of hits.entries()) {
        const recent = timestamps.filter((t) => t > cutoff);
        if (recent.length === 0) hits.delete(k);
        else hits.set(k, recent);
      }
    }

    const recent = (hits.get(key) || []).filter((t) => t > cutoff);
    if (recent.length >= max) {
      const retryAfterSec = Math.max(1, Math.ceil((recent[0] + windowMs - now) / 1000));
      res.set('Retry-After', String(retryAfterSec));
      return res.status(429).json({
        success: false,
        message
      });
    }

    recent.push(now);
    hits.set(key, recent);
    return next();
  };
};

module.exports = { createRateLimiter };
