// Lab 14 Graded Task 3: log redaction and levels
const request = require('supertest');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const createApp = require('../src/app');
const User = require('../src/models/user.model');
const { lines, raw } = require('../src/utils/logger');

let app;
const PASSWORD = 'S3cret-Pa55word!';
const EMAIL = 'logcheck@example.com';

beforeAll(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  app = await createApp();
  await User.deleteMany({ email: EMAIL });
  await User.create({ name: 'Log Check', email: EMAIL, role: 'student', regNo: 'FA23-BAI-058',
    passwordHash: await bcrypt.hash(PASSWORD, 4) });
});
afterAll(async () => { await mongoose.disconnect(); });

const byId = id => lines.filter(l => l.correlationId === id);
const rawById = id => raw.filter(s => s.includes(`"correlationId":"${id}"`)).join('\n');

test('a successful login never writes the password or the token/Authorization header', async () => {
  const res = await request(app).post('/api/auth/login')
    .set({ 'x-correlation-id': 'redact-ok', Authorization: 'Bearer should-not-be-logged' })
    .send({ email: EMAIL, password: PASSWORD });
  expect(res.status).toBe(200);
  const text = rawById('redact-ok');
  expect(text.length).toBeGreaterThan(0);
  expect(text).not.toContain(PASSWORD);
  expect(text).not.toContain(res.body.accessToken);
  expect(text).not.toContain('should-not-be-logged');
  expect(raw.join('\n')).not.toContain(PASSWORD); // not in ANY captured line
});

test('the logger redacts sensitive keys even if a developer logs them by mistake', () => {
  const { logger } = require('../src/utils/logger');
  logger.info({ password: 'leak-me', accessToken: 'tok-leak', req: { headers: { authorization: 'Bearer leak' } } }, 'oops');
  const last = raw[raw.length - 1];
  expect(last).not.toMatch(/leak-me|tok-leak|Bearer leak/);
  expect(last).toContain('[REDACTED]');
});

test('a failed login produces a warn line with the email but no password', async () => {
  const res = await request(app).post('/api/auth/login')
    .set('x-correlation-id', 'login-fail').send({ email: EMAIL, password: 'wrong-password' });
  expect(res.status).toBe(401);
  expect(res.body.error.code).toBe('INVALID_CREDENTIALS');
  const warn = byId('login-fail').find(l => l.msg === 'login failed');
  expect(warn).toBeDefined();
  expect(warn.level).toBe(40);            // pino warn
  expect(warn.email).toBe(EMAIL);
  expect(rawById('login-fail')).not.toContain('wrong-password');
});

test('an unhandled error produces an error line with the same correlation id as the request', async () => {
  const res = await request(app).get('/__test/boom').set('x-correlation-id', 'boom-001');
  expect(res.status).toBe(500);
  expect(res.body.error.code).toBe('INTERNAL');
  expect(res.body.error.message).not.toMatch(/boom/);   // internals are not leaked to the client
  const mine = byId('boom-001');
  const err = mine.find(l => l.level === 50);
  expect(err).toBeDefined();
  expect(err.msg).toBe('unhandled error');
  expect(err.correlationId).toBe(res.headers['x-correlation-id']);
  expect(mine.map(l => l.msg)).toEqual(['request received', 'unhandled error', 'request completed']);
});
