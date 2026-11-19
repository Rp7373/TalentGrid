/**
 * Lightweight cookie parser middleware.
 * Parses the incoming HTTP 'Cookie' header and populates `req.cookies` as a key-value object.
 */
const cookieParser = (req, res, next) => {
  req.cookies = {};
  const cookieHeader = req.headers.cookie;

  if (cookieHeader) {
    const rawCookies = cookieHeader.split(';');
    for (const rawCookie of rawCookies) {
      const parts = rawCookie.split('=');
      const key = parts[0]?.trim();
      const val = parts.slice(1).join('=').trim();
      if (key) {
        try {
          req.cookies[key] = decodeURIComponent(val);
        } catch {
          req.cookies[key] = val;
        }
      }
    }
  }

  next();
};

module.exports = cookieParser;
