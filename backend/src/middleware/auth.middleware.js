const { User } = require('../models');
const { ACCESS_COOKIE_NAME, verifyAccessToken } = require('../utils/jwt');

/**
 * Authentication middleware.
 * Verifies access JWT from HttpOnly cookie ('token') or Authorization Bearer header.
 * Attaches the authenticated User instance to `req.user`.
 */
const authenticate = async (req, res, next) => {
  let token = null;

  // 1. Check HttpOnly cookie first (primary secure method)
  if (req.cookies && req.cookies[ACCESS_COOKIE_NAME]) {
    token = req.cookies[ACCESS_COOKIE_NAME];
  }
  // 2. Check Authorization Bearer header as standard REST fallback
  else if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer ')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required. No token provided.',
    });
  }

  try {
    const decoded = verifyAccessToken(token);

    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Account not found. Authentication revoked.',
      });
    }

    if (user.status !== 'active') {
      return res.status(403).json({
        success: false,
        message: `Account is ${user.status}. Please contact system support.`,
      });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Session expired. Please log in again.',
      });
    }
    return res.status(401).json({
      success: false,
      message: 'Invalid authentication token.',
    });
  }
};

module.exports = authenticate;
