const crypto = require('crypto');
const jwt = require('jsonwebtoken');

const DEV_ACCESS_SECRET = 'talentgrid_dev_jwt_secret_key_change_in_production';
const DEV_REFRESH_SECRET = 'talentgrid_dev_refresh_jwt_secret_change_in_production';

const ACCESS_COOKIE_NAME = 'token';
const REFRESH_COOKIE_NAME = 'refreshToken';
const REFRESH_COOKIE_PATH = '/api/auth';

const DEFAULT_ACCESS_EXPIRES_IN = '15m';
const DEFAULT_REFRESH_EXPIRES_IN = '7d';
const DEFAULT_ACCESS_MAX_AGE_MS = 15 * 60 * 1000;
const DEFAULT_REFRESH_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * Parse duration strings (e.g., "15m", "7d", "1h", "30s") into milliseconds.
 */
const parseDurationToMs = (duration, fallbackMs) => {
  if (typeof duration === 'number' && Number.isFinite(duration) && duration > 0) {
    return duration * 1000;
  }
  if (typeof duration !== 'string') {
    return fallbackMs;
  }

  const trimmed = duration.trim();
  const match = /^(\d+)\s*(ms|s|m|h|d)$/i.exec(trimmed);
  if (!match) {
    const numeric = Number(trimmed);
    return Number.isFinite(numeric) && numeric > 0 ? numeric * 1000 : fallbackMs;
  }

  const value = Number(match[1]);
  const unit = match[2].toLowerCase();
  const multipliers = {
    ms: 1,
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };

  return value * multipliers[unit];
};

/**
 * Resolve the JWT access-token signing secret.
 * Never falls back to an insecure literal when NODE_ENV === 'production'.
 */
const getAccessTokenSecret = () => {
  const secret = process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET;
  if (secret && secret.trim()) {
    return secret.trim();
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Missing required JWT_ACCESS_SECRET (or JWT_SECRET) in production environment.');
  }
  return DEV_ACCESS_SECRET;
};

/**
 * Resolve the JWT refresh-token signing secret.
 * Never falls back to an insecure literal when NODE_ENV === 'production'.
 */
const getRefreshTokenSecret = () => {
  const secret = process.env.JWT_REFRESH_SECRET;
  if (secret && secret.trim()) {
    return secret.trim();
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Missing required JWT_REFRESH_SECRET in production environment.');
  }
  return DEV_REFRESH_SECRET;
};

/**
 * Validate required JWT secrets on application startup in production.
 */
const validateJwtConfig = () => {
  if (process.env.NODE_ENV !== 'production') {
    return;
  }

  const accessSecret = getAccessTokenSecret();
  const refreshSecret = getRefreshTokenSecret();

  if (accessSecret === refreshSecret) {
    throw new Error('JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must be distinct in production.');
  }
};

/**
 * Compute SHA-256 hex digest for storing refresh tokens safely at rest.
 */
const hashToken = (token) => {
  return crypto.createHash('sha256').update(String(token)).digest('hex');
};

/**
 * Generate a cryptographically random token family identifier.
 */
const generateFamilyId = () => {
  return crypto.randomUUID();
};

/**
 * Generate a signed short-lived access JWT (default: 15m).
 * Role is strictly embedded on the server and verified cryptographically.
 */
const generateAccessToken = (user) => {
  const secret = getAccessTokenSecret();
  const expiresIn = process.env.JWT_ACCESS_EXPIRES_IN || DEFAULT_ACCESS_EXPIRES_IN;

  return jwt.sign(
    {
      id: user._id.toString(),
      email: user.email,
      role: user.role,
      type: 'access',
    },
    secret,
    { expiresIn }
  );
};

/**
 * Backward-compatible alias for generating an access token.
 */
const generateToken = (user) => generateAccessToken(user);

/**
 * Generate a signed long-lived refresh JWT (default: 7d) bound to a session family.
 */
const generateRefreshToken = (user, familyId) => {
  const secret = getRefreshTokenSecret();
  const expiresIn = process.env.JWT_REFRESH_EXPIRES_IN || DEFAULT_REFRESH_EXPIRES_IN;

  return jwt.sign(
    {
      id: user._id.toString(),
      familyId,
      jti: crypto.randomUUID(),
      type: 'refresh',
    },
    secret,
    { expiresIn }
  );
};

/**
 * Verify an access JWT signature, expiration, and token type.
 */
const verifyAccessToken = (token) => {
  const decoded = jwt.verify(token, getAccessTokenSecret());
  if (decoded.type && decoded.type !== 'access') {
    const err = new jwt.JsonWebTokenError('Invalid access token type');
    throw err;
  }
  return decoded;
};

/**
 * Verify a refresh JWT signature, expiration, and required claims.
 */
const verifyRefreshToken = (token) => {
  const decoded = jwt.verify(token, getRefreshTokenSecret());
  if (decoded.type !== 'refresh' || !decoded.id || !decoded.familyId) {
    const err = new jwt.JsonWebTokenError('Invalid refresh token payload');
    throw err;
  }
  return decoded;
};

/**
 * Build consistent cookie flags across set and clear operations.
 */
const getCookieOptions = (path = '/') => {
  const isProduction = process.env.NODE_ENV === 'production';
  const defaultSameSite = isProduction ? 'none' : 'lax';
  const rawSameSite = (process.env.COOKIE_SAMESITE || defaultSameSite).trim().toLowerCase();
  const sameSite = ['lax', 'strict', 'none'].includes(rawSameSite) ? rawSameSite : defaultSameSite;
  const secure = isProduction || sameSite === 'none';

  return {
    httpOnly: true,
    secure,
    sameSite,
    path,
  };
};

/**
 * Set short-lived HttpOnly access cookie ('token', path '/').
 */
const setAccessCookie = (res, token) => {
  const expiresIn = process.env.JWT_ACCESS_EXPIRES_IN || DEFAULT_ACCESS_EXPIRES_IN;
  const maxAge = parseDurationToMs(expiresIn, DEFAULT_ACCESS_MAX_AGE_MS);

  res.cookie(ACCESS_COOKIE_NAME, token, {
    ...getCookieOptions('/'),
    maxAge,
  });
};

/**
 * Set long-lived HttpOnly refresh cookie ('refreshToken', path '/api/auth').
 */
const setRefreshCookie = (res, refreshToken) => {
  const expiresIn = process.env.JWT_REFRESH_EXPIRES_IN || DEFAULT_REFRESH_EXPIRES_IN;
  const maxAge = parseDurationToMs(expiresIn, DEFAULT_REFRESH_MAX_AGE_MS);

  res.cookie(REFRESH_COOKIE_NAME, refreshToken, {
    ...getCookieOptions(REFRESH_COOKIE_PATH),
    maxAge,
  });
};

/**
 * Set both access and refresh HttpOnly cookies.
 */
const setAuthCookies = (res, accessToken, refreshToken) => {
  setAccessCookie(res, accessToken);
  if (refreshToken) {
    setRefreshCookie(res, refreshToken);
  }
};

/**
 * Backward-compatible alias for setting the access cookie.
 */
const setAuthCookie = (res, token) => setAccessCookie(res, token);

/**
 * Clear both access and refresh HttpOnly cookies using exact matching options.
 */
const clearAuthCookies = (res) => {
  res.cookie(ACCESS_COOKIE_NAME, '', {
    ...getCookieOptions('/'),
    expires: new Date(0),
  });
  res.cookie(REFRESH_COOKIE_NAME, '', {
    ...getCookieOptions(REFRESH_COOKIE_PATH),
    expires: new Date(0),
  });
};

/**
 * Backward-compatible alias that clears authentication cookies.
 */
const clearAuthCookie = (res) => clearAuthCookies(res);

module.exports = {
  ACCESS_COOKIE_NAME,
  REFRESH_COOKIE_NAME,
  REFRESH_COOKIE_PATH,
  getAccessTokenSecret,
  getRefreshTokenSecret,
  validateJwtConfig,
  hashToken,
  generateFamilyId,
  generateAccessToken,
  generateToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  getCookieOptions,
  setAccessCookie,
  setRefreshCookie,
  setAuthCookies,
  setAuthCookie,
  clearAuthCookies,
  clearAuthCookie,
};
