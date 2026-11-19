const jwt = require('jsonwebtoken');
const { User } = require('../models');

/**
 * Authentication middleware.
 * Verifies JWT token from HttpOnly cookie or Authorization Bearer header.
 * Attaches the authenticated User instance to `req.user`.
 */
const authenticate = async (req, res, next) => {
  let token = null;

  // 1. Check HttpOnly cookie first (primary secure method)
  if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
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
    const secret = process.env.JWT_SECRET || 'talentgrid_dev_jwt_secret_key_change_in_production';
    const decoded = jwt.verify(token, secret);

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
