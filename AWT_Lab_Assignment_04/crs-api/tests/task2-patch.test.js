// Lab 14 Graded Task 2: PATCH /api/v1/courses/:code matrix
const request = require('supertest');
const mongoose = require('mongoose');
const createApp = require('../src/app');
const auth = require('./helpers');

let app;
const base = { code: 'TST201', title: 'Patch Course', department: 'CS', creditHours: 3, capacity: 30 };
const patch = (code, body, token = auth.teacher()) =>
  request(app).patch(`/api/v1/courses/${code}`).set(auth.bearer(token)).send(body);

beforeAll(async () => { await mongoose.connect(process.env.MONGO_URI); app = await createApp(); });
beforeEach(async () => {
  await mongoose.connection.collection('courses').deleteMany({ code: /^TST2/ });
  await request(app).post('/api/v1/courses').set(auth.bearer(auth.teacher())).send(base);
});
afterAll(async () => { await mongoose.disconnect(); });

describe('PATCH /api/v1/courses/:code', () => {
  test('valid change returns 200 and persists', async () => {
    const res = await patch('TST201', { title: 'Patched Title', capacity: 45 });
    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ code: 'TST201', title: 'Patched Title', capacity: 45 });
    const again = await request(app).get('/api/v1/courses/TST201');
    expect(again.body.data.title).toBe('Patched Title');
  });

  test('changing code returns 422 READ_ONLY_FIELD and changes nothing', async () => {
    const res = await patch('TST201', { code: 'TST299' });
    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('READ_ONLY_FIELD');
    expect(res.body.error.details.map(d => d.field)).toContain('code');
    expect((await request(app).get('/api/v1/courses/TST299')).status).toBe(404);
  });

  test('unknown course returns 404 NOT_FOUND', async () => {
    const res = await patch('ZZZ999', { title: 'Nobody Home' });
    expect(res.status).toBe(404);
    expect(res.body).toMatchObject({ error: { status: 404, code: 'NOT_FOUND' } });
  });

  test('a student token returns 403 FORBIDDEN', async () => {
    const res = await patch('TST201', { title: 'Student Edit' }, auth.student());
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });

  test('invalid value returns 422 VALIDATION_FAILED naming the field', async () => {
    const res = await patch('TST201', { creditHours: 9 });
    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('VALIDATION_FAILED');
    expect(res.body.error.details[0].field).toBe('creditHours');
  });

  test('no token returns 401', async () => {
    const res = await request(app).patch('/api/v1/courses/TST201').send({ title: 'Anonymous' });
    expect(res.status).toBe(401);
  });
});
