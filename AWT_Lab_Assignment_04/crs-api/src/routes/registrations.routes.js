const { Router } = require('express');
const svc = require('../services/registration.service');
const { AppError } = require('../utils/AppError');
const { authenticate } = require('../middleware/auth');

const r = Router({ mergeParams: true });
const REGNO = /^(FA|SP)\d{2}-(BCS|BSE|BAI|BDS)-\d{3}$/;
const CODE = /^[A-Z]{3}\d{3}$/;

// a student may only touch their own registrations; teachers/admins/service may act for anyone
function ownerOrStaff(req, _res, next) {
  const { regNo } = req.params;
  if (!REGNO.test(regNo)) {
    return next(new AppError(422, 'VALIDATION_FAILED', 'Request is invalid', [{ field: 'regNo', message: 'Format: FA23-BCS-045' }]));
  }
  if (req.user.role === 'student' && req.user.regNo !== regNo) {
    return next(new AppError(403, 'FORBIDDEN', 'You can only manage your own registrations'));
  }
  next();
}

r.use(authenticate, ownerOrStaff);

r.get('/', async (req, res) => res.json(await svc.listFor(req.params.regNo)));

r.post('/', async (req, res) => {
  const courseCode = req.body?.courseCode;
  if (typeof courseCode !== 'string' || !CODE.test(courseCode)) {
    throw new AppError(422, 'VALIDATION_FAILED', 'Request body is invalid', [{ field: 'courseCode', message: 'Format: CSC337' }]);
  }
  const data = await svc.register(req.params.regNo, courseCode);
  res.status(201).json({ data });
});

r.delete('/:courseCode', async (req, res) => {
  await svc.drop(req.params.regNo, req.params.courseCode.toUpperCase());
  res.status(204).end();
});

module.exports = r;
