const { Router } = require('express');
const mongoose = require('mongoose');
const User = require('../models/user.model');
const { AppError, notFound } = require('../utils/AppError');
const { authenticate, requireRole } = require('../middleware/auth');
const { logger } = require('../utils/logger');

const r = Router();
r.use(authenticate);

// Lab 11 Task 2 (server side of the profile form): the signed-in user edits name/email/semester
r.get('/me', async (req, res) => {
  const user = await User.findById(req.user.sub);
  if (!user) throw notFound('User');
  res.json({ data: user });
});

r.patch('/me', async (req, res) => {
  const { name, email, semester } = req.body || {};
  const details = [];
  if (typeof name !== 'string' || name.trim().length < 2) details.push({ field: 'name', message: 'Name must be at least 2 characters' });
  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) details.push({ field: 'email', message: 'Enter a valid email' });
  if (!Number.isInteger(semester) || semester < 1 || semester > 8) details.push({ field: 'semester', message: 'Semester 1–8' });
  if (details.length) throw new AppError(422, 'VALIDATION_FAILED', 'Request body is invalid', details);
  const taken = await User.exists({ email: email.toLowerCase(), _id: { $ne: req.user.sub } });
  if (taken) {
    throw new AppError(409, 'EMAIL_TAKEN', 'Email is already used by another account', [{ field: 'email', message: 'This email is already in use' }]);
  }
  const user = await User.findByIdAndUpdate(req.user.sub, { name: name.trim(), email: email.toLowerCase(), semester }, { new: true });
  if (!user) throw notFound('User');
  res.json({ data: user });
});

// Lab 12 Task 3: admin-only user list and role change (the API is the third, final enforcement)
r.get('/', requireRole('admin'), async (_req, res) => {
  res.json({ data: await User.find().sort({ role: 1, name: 1 }) });
});

r.patch('/:id/role', requireRole('admin'), async (req, res) => {
  const { role } = req.body || {};
  if (!['student', 'teacher', 'admin'].includes(role)) {
    throw new AppError(422, 'VALIDATION_FAILED', 'Request body is invalid', [{ field: 'role', message: 'role must be student, teacher or admin' }]);
  }
  if (!mongoose.isValidObjectId(req.params.id)) throw notFound('User');
  if (req.params.id === req.user.sub && role !== 'admin') {
    throw new AppError(409, 'SELF_DEMOTION', 'Admins cannot remove their own admin role');
  }
  const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true });
  if (!user) throw notFound('User');
  logger.info({ event: 'user.role.changed', userId: req.params.id, role, by: req.user.sub }, 'role changed');
  res.json({ data: user });
});

module.exports = r;
