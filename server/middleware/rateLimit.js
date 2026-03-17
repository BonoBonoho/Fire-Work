const windowMs = Number(process.env.RATE_LIMIT_WINDOW_MS || "60000");
const maxRequests = Number(process.env.RATE_LIMIT_MAX_REQUESTS || "20");

const requests = new Map();

function prune(now, values) {
  return values.filter((time) => now - time < windowMs);
}

export function rateLimit(req, res, next) {
  const now = Date.now();
  const key = req.headers["x-user-id"] || req.ip || "anonymous";
  const values = prune(now, requests.get(key) || []);
  values.push(now);
  requests.set(key, values);

  if (values.length > maxRequests) {
    return res.status(429).json({
      error: "rate_limited",
      message: "요청이 많습니다. 잠시 후 다시 시도해주세요.",
    });
  }

  res.setHeader("X-RateLimit-Limit", String(maxRequests));
  res.setHeader("X-RateLimit-Remaining", String(Math.max(maxRequests - values.length, 0)));
  return next();
}
