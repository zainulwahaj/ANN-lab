const { Router } = require('express');
const svc = require('../services/course.service');
const { validate } = require('../utils/validate');
const { AppError } = require('../utils/AppError');
const { authenticate, requireRole } = require('../middleware/auth');

const r = Router();
const CODE = /^[A-Za-z]{3}\d{3}$/;

r.get('/', async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const department = typeof req.query.department === 'string' && req.query.department ? req.query.department : undefined;
  res.json(await svc.list({ department, page, limit }));
});

r.get('/:code', async (req, res) => {
  res.json({ data: await svc.get(req.params.code.toUpperCase()) });
});

r.post('/', authenticate, requireRole('teacher', 'admin'), async (req, res) => {
  const course = await svc.create(validate('course', req.body));
  res.status(201).location(`/api/v1/courses/${course.code}`).json({ data: course });
});

r.patch('/:code', authenticate, requireRole('teacher', 'admin'), async (req, res) => {
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  // Lab 14 Task 2: code (and the server-owned counter) are read-only
  const readOnly = ['code', 'enrolled'].filter(f => body[f] !== undefined);
  if (readOnly.length) {
    throw new AppError(422, 'READ_ONLY_FIELD', 'Field cannot be changed',
      readOnly.map(field => ({ field, message: `${field} is read-only` })));
  }
  const changes = validate('course', body, { partial: true });
  if (!Object.keys(changes).length) {
    throw new AppError(422, 'VALIDATION_FAILED', 'Request body is invalid', [{ field: 'body', message: 'no updatable fields' }]);
  }
  if (!CODE.test(req.params.code)) throw new AppError(404, 'NOT_FOUND', 'Course not found');
  res.json({ data: await svc.update(req.params.code.toUpperCase(), changes) });
});

r.delete('/:code', authenticate, requireRole('admin'), async (req, res) => {
  await svc.remove(req.params.code.toUpperCase());
  res.status(204).end();
});

module.exports = r;
