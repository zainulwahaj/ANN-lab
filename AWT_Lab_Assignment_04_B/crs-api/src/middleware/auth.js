// Lab 5 JWT middleware (roles: student, teacher, admin) + server-to-server API key (Lab 10 Server Action)
const jwt = require('jsonwebtoken');
const crypto = require('node:crypto');
const config = require('../config');
const { AppError } = require('../utils/AppError');

function unauthorized(res, code, message) {
  // code is also top-level so clients (and the Lab 14 tests) can read res.body.code
  return res.status(401).json({ error: { status: 401, code, message }, code });
}

function safeEqual(a, b) {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

function authenticate(req, res, next) {
  const key = req.get('x-api-key');
  if (key && config.apiKey && safeEqual(key, config.apiKey)) {
    req.user = { sub: 'service:crs-web', role: 'service' };
    return next();
  }
  const header = req.get('authorization') || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) return unauthorized(res, 'UNAUTHENTICATED', 'Missing bearer token');
  try {
    req.user = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
    return next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') return unauthorized(res, 'TOKEN_EXPIRED', 'Access token expired');
    return unauthorized(res, 'INVALID_TOKEN', 'Invalid token');
  }
}

// 'service' (the Next.js server holding API_KEY) is trusted like a teacher, never like an admin
const requireRole = (...roles) => (req, _res, next) => {
  const role = req.user?.role === 'service' ? 'teacher' : req.user?.role;
  if (!roles.includes(role)) return next(new AppError(403, 'FORBIDDEN', 'Insufficient role'));
  next();
};

module.exports = { authenticate, requireRole };
