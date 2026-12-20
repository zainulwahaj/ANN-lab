// Lab 14 Graded Task 1: the 404 contract for GET /api/v1/courses/:code
const request = require('supertest');
const mongoose = require('mongoose');
const createApp = require('../src/app');
const auth = require('./helpers');

let app;
const course = { code: 'TST404', title: 'Contract Course', department: 'CS', creditHours: 3, capacity: 25 };

beforeAll(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  app = await createApp();
  await mongoose.connection.collection('courses').deleteMany({ code: /^TST4/ });
  await request(app).post('/api/v1/courses').set(auth.bearer(auth.teacher())).send(course);
});
afterAll(async () => { await mongoose.disconnect(); });

describe('GET /api/v1/courses/:code', () => {
  test('happy path: 200 with the full course body', async () => {
    const res = await request(app).get('/api/v1/courses/TST404');
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/application\/json/);
    expect(res.body.data).toMatchObject({ ...course, enrolled: 0 });
    expect(res.body.data).not.toHaveProperty('_id');
  });

  test('lower-case code resolves to the same course', async () => {
    const res = await request(app).get('/api/v1/courses/tst404');
    expect(res.status).toBe(200);
    expect(res.body.data.code).toBe('TST404');
  });

  test('unknown code: 404 with the exact error contract', async () => {
    const res = await request(app).get('/api/v1/courses/ZZZ999');
    expect(res.status).toBe(404);
    expect(res.body).toMatchObject({ error: { status: 404, code: 'NOT_FOUND' } });
    expect(Object.keys(res.body)).toEqual(['error']);   // nothing else leaks (no stack, no data)
    expect(res.headers['x-correlation-id']).toBeDefined();
  });
});
