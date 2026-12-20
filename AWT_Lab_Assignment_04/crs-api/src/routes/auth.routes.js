const { Router } = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/user.model');
const config = require('../config');
const { logger } = require('../utils/logger');

const r = Router();

r.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(422).json({ error: { status: 422, code: 'VALIDATION_FAILED', message: 'email and password are required' } });
  }
  const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    logger.warn({ event: 'auth.login.failed', email }, 'login failed'); // never the password
    return res.status(401).json({ error: { status: 401, code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' } });
  }
  const accessToken = jwt.sign(
    { sub: String(user._id), role: user.role, email: user.email, regNo: user.regNo },
    config.jwtSecret, { expiresIn: config.accessTokenTtl, algorithm: 'HS256' });
  logger.info({ event: 'auth.login.ok', userId: String(user._id), role: user.role }, 'login ok');
  res.json({ accessToken, user: user.toJSON() });
});

module.exports = r;
