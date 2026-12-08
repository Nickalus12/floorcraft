const buckets = new Map();

export function rateLimit(req, res, next) {
  const key = req.get("x-api-key") || req.ip;
  const now = Date.now();
  const bucket = buckets.get(key) || { tokens: 60, at: now };
  bucket.tokens = Math.min(60, bucket.tokens + ((now - bucket.at) / 60000) * 60);
  bucket.at = now;
  if (bucket.tokens < 1) {
    res.set("Retry-After", String(Math.ceil((1 - bucket.tokens) * 1)));
    return res.status(429).json({ error: "rate_limited" });
  }
  bucket.tokens -= 1;
  buckets.set(key, bucket);
  return next();
}
