const { rateLimit } = require('express-rate-limit');

/**
 * Security-conscious rate limit thresholds (requests per time window per client IP).
 *
 * - api:      100 requests / 15 minutes for general /api/* endpoints
 * - login:     10 requests / 15 minutes for /api/auth/login (brute-force protection)
 * - register:   5 requests / 15 minutes for /api/auth/register/* (spam/abuse protection)
 * - refresh:   20 requests / 15 minutes for /api/auth/refresh (token rotation abuse protection)
 */
const RATE_LIMIT_CONFIG = Object.freeze({
  api: Object.freeze({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    code: 'RATE_LIMIT_EXCEEDED',
    message: 'Too many requests from this IP address. Please try again later.',
  }),
  login: Object.freeze({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    code: 'RATE_LIMIT_EXCEEDED',
    message: 'Too many login attempts from this IP address. Please try again later.',
  }),
  register: Object.freeze({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    code: 'RATE_LIMIT_EXCEEDED',
    message: 'Too many registration attempts from this IP address. Please try again later.',
  }),
  refresh: Object.freeze({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    code: 'RATE_LIMIT_EXCEEDED',
    message: 'Too many token refresh requests from this IP address. Please try again later.',
  }),
});

/**
 * Resolve Express `trust proxy` setting safely for reverse-proxy deployments
 * (e.g. Render, Railway, DigitalOcean App Platform, Nginx).
 *
 * Defaults to `1` (trust a single immediate proxy hop) so `req.ip` reflects the
 * client IP appended by the hosting proxy without blindly trusting arbitrary
 * client-supplied `X-Forwarded-For` proxy chains (`true` is explicitly rejected).
 *
 * Override via TRUST_PROXY env var:
 *   - '0' | 'false' -> false (direct connections, no proxy)
 *   - positive integer (e.g. '1', '2') -> numeric hop count
 *   - 'loopback' | 'linklocal' | 'uniquelocal' or comma-separated proxy IPs/CIDRs
 */
const resolveTrustProxy = () => {
  const raw = process.env.TRUST_PROXY;
  if (raw === undefined || raw === null || String(raw).trim() === '') {
    return 1;
  }

  const normalized = String(raw).trim();
  const lower = normalized.toLowerCase();

  if (lower === 'false' || lower === '0') {
    return false;
  }

  if (lower === 'true') {
    console.warn(
      '[Security] TRUST_PROXY=true blindly trusts arbitrary proxy chains and is disallowed. Falling back to 1 hop.'
    );
    return 1;
  }

  if (/^\d+$/.test(normalized)) {
    const hops = Number.parseInt(normalized, 10);
    return hops > 0 ? hops : false;
  }

  if (normalized.includes(',')) {
    const subnets = normalized
      .split(',')
      .map((entry) => entry.trim())
      .filter(Boolean);
    return subnets.length > 0 ? subnets : 1;
  }

  return normalized;
};

/**
 * Bypass rate limiting only when running automated integration tests in `NODE_ENV=test`,
 * unless `RATE_LIMIT_TEST_ENABLED=true` is explicitly set (used by rate-limit tests).
 * Production (`NODE_ENV=production`) and development never bypass rate limits.
 */
const isTestRateLimitBypassed = () => {
  return process.env.NODE_ENV === 'test' && process.env.RATE_LIMIT_TEST_ENABLED !== 'true';
};

/**
 * Identify paths that should be skipped by the general API limiter because they are
 * either unthrottled health checks or governed by their own stricter auth limiters.
 */
const isExcludedFromGeneralApiLimiter = (req) => {
  const rawPath = `${req.baseUrl || ''}${req.path || ''}`;
  const normalizedPath = (rawPath.replace(/\/+$/, '') || '/').toLowerCase();

  if (normalizedPath === '/api/health') {
    return true;
  }

  if (normalizedPath === '/api/auth/login' || normalizedPath === '/api/auth/refresh') {
    return true;
  }

  if (normalizedPath === '/api/auth/register' || normalizedPath.startsWith('/api/auth/register/')) {
    return true;
  }

  return false;
};

/**
 * Factory for creating standardized express-rate-limit middleware instances.
 * All rate-limit rejections return HTTP 429 with a consistent JSON payload
 * containing `success: false`, `code`, and `message`, without internal details.
 */
const createRateLimiter = ({
  windowMs,
  limit,
  message,
  code = 'RATE_LIMIT_EXCEEDED',
  skip = null,
}) => {
  return rateLimit({
    windowMs,
    limit,
    standardHeaders: 'draft-6',
    legacyHeaders: false,
    skip: (req, res) => {
      if (isTestRateLimitBypassed()) {
        return true;
      }
      return typeof skip === 'function' ? Boolean(skip(req, res)) : false;
    },
    handler: (req, res) => {
      res.status(429).json({
        success: false,
        code,
        message,
      });
    },
  });
};

const apiLimiter = createRateLimiter({
  ...RATE_LIMIT_CONFIG.api,
  skip: isExcludedFromGeneralApiLimiter,
});

const loginLimiter = createRateLimiter(RATE_LIMIT_CONFIG.login);
const registerLimiter = createRateLimiter(RATE_LIMIT_CONFIG.register);
const refreshLimiter = createRateLimiter(RATE_LIMIT_CONFIG.refresh);

module.exports = {
  RATE_LIMIT_CONFIG,
  resolveTrustProxy,
  createRateLimiter,
  apiLimiter,
  loginLimiter,
  registerLimiter,
  refreshLimiter,
};
