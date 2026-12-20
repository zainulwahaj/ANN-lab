// Signs tokens directly with the secret, so tests do not depend on the login route
const jwt = require('jsonwebtoken');
const secret = () => process.env.JWT_ACCESS_SECRET || 'test-secret';
const token = (role, opts = {}, extra = {}) =>
  jwt.sign({ sub: 'u-' + role, role, email: role + '@test.local', ...extra }, secret(), { expiresIn: '5m', ...opts });

module.exports = {
  teacher: () => token('teacher'),
  student: (regNo = 'FA23-BAI-058') => token('student', {}, { regNo }),
  admin: () => token('admin'),
  expired: () => token('teacher', { expiresIn: -10 }),
  tampered: () => token('teacher').slice(0, -4) + 'aaaa',
  bearer: t => ({ Authorization: `Bearer ${t}` }),
};
