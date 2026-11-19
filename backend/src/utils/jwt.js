const jwt = require('jsonwebtoken');

/**
 * Generate a signed JWT token containing user id, email, and role.
 * Role is strictly embedded on the server and verified cryptographically.
 */
const generateToken = (user) => {
  const secret = process.env.JWT_SECRET || 'talentgrid_dev_jwt_secret_key_change_in_production';
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';

  return jwt.sign(
    {
      id: user._id.toString(),
      email: user.email,
      role: user.role,
    },
    secret,
    { expiresIn }
  );
};

/**
 * Set a secure HttpOnly cookie containing the JWT token.
 */
const setAuthCookie = (res, token) => {
  const isProduction = process.env.NODE_ENV === 'production';
  const maxAge = 7 * 24 * 60 * 60 * 1000; // 7 days in milliseconds

  res.cookie('token', token, {
    httpOnly: true, // Prevents client-side JS from reading cookie (XSS protection)
    secure: isProduction, // HTTPS only in production
    sameSite: isProduction ? 'none' : 'lax', // CSRF mitigation
    maxAge,
    path: '/',
  });
};

/**
 * Clear the authentication cookie on logout.
 */
const clearAuthCookie = (res) => {
  const isProduction = process.env.NODE_ENV === 'production';

  res.cookie('token', '', {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    expires: new Date(0),
    path: '/',
  });
};

module.exports = {
  generateToken,
  setAuthCookie,
  clearAuthCookie,
};
