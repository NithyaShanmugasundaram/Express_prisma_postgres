const jwt = require('jsonwebtoken');

const cookieName = 'auth_token';
const cookieMaxAge = 24 * 60 * 60 * 1000;

function getFrontendOrigin() {
  const configuredOrigin =
    process.env.FRONTEND_ORIGIN || 'http://localhost:5173';
  return new URL(configuredOrigin).origin;
}

function getJwtSecret(res) {
  if (!process.env.JWT_SECRET) {
    console.error('JWT_SECRET is not configured');
    res.status(500).json({ error: 'Authentication is not configured' });
    return null;
  }

  return process.env.JWT_SECRET;
}

function setAuthCookie(res, userId, secret) {
  const token = jwt.sign({ sub: userId }, secret, { expiresIn: '1d' });
  const isProduction = process.env.NODE_ENV === 'production';

  res.cookie(cookieName, token, {
    httpOnly: true,
    sameSite: isProduction ? 'none' : 'lax',
    secure: isProduction,
    maxAge: cookieMaxAge,
    path: '/',
  });
}

function clearAuthCookie(res) {
  const isProduction = process.env.NODE_ENV === 'production';

  res.clearCookie(cookieName, {
    httpOnly: true,
    sameSite: isProduction ? 'none' : 'lax',
    secure: isProduction,
    path: '/',
  });
}

function requireTrustedOrigin(req, res, next) {
  const origin = req.get('origin');

  if (origin && origin !== getFrontendOrigin()) {
    return res.status(403).json({ error: 'Untrusted request origin' });
  }

  return next();
}

function requireAuth(req, res, next) {
  const secret = getJwtSecret(res);
  if (!secret) {
    return;
  }

  const token = req.cookies?.[cookieName];
  if (!token) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  try {
    const payload = jwt.verify(token, secret);
    if (typeof payload === 'string' || typeof payload.sub !== 'string') {
      clearAuthCookie(res);
      return res.status(401).json({ error: 'Authentication required' });
    }

    req.userId = payload.sub;
    return next();
  } catch {
    clearAuthCookie(res);
    return res.status(401).json({ error: 'Authentication required' });
  }
}

module.exports = {
  clearAuthCookie,
  getFrontendOrigin,
  getJwtSecret,
  requireAuth,
  requireTrustedOrigin,
  setAuthCookie,
};
