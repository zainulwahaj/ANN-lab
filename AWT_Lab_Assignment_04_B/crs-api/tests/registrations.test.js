// Supports Lab 12: registration rules the web app relies on (COURSE_FULL, ALREADY_REGISTERED, ownership)
const request = require('supertest');
const mongoose = require('mongoose');
const createApp = require('../src/app');
const auth = require('./helpers');

let app;
const me = 'FA23-BAI-058';
const url = (regNo = me) => `/api/v1/students/${regNo}/registrations`;

beforeAll(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  app = await createApp();
  const db = mongoose.connection;
  await db.collection('courses').deleteMany({ code: /^TST3/ });
  await db.collection('registrations').deleteMany({ regNo: me });
  await request(app).post('/api/v1/courses').set(auth.bearer(auth.teacher()))
    .send({ code: 'TST301', title: 'Open Course', department: 'CS', creditHours: 3, capacity: 5 });
  await request(app).post('/api/v1/courses').set(auth.bearer(auth.teacher()))
    .send({ code: 'TST302', title: 'Tiny Course', department: 'CS', creditHours: 2, capacity: 1 });
  await request(app).post(url('FA23-BCS-045')).set(auth.bearer(auth.admin())).send({ courseCode: 'TST302' }); // fills it
});
afterAll(async () => { await mongoose.disconnect(); });

test('register, duplicate, full, list with credit total, drop', async () => {
  const s = auth.bearer(auth.student(me));
  expect((await request(app).post(url()).set(s).send({ courseCode: 'TST301' })).status).toBe(201);
  const dup = await request(app).post(url()).set(s).send({ courseCode: 'TST301' });
  expect([dup.status, dup.body.error.code]).toEqual([409, 'ALREADY_REGISTERED']);
  const full = await request(app).post(url()).set(s).send({ courseCode: 'TST302' });
  expect([full.status, full.body.error.code]).toEqual([409, 'COURSE_FULL']);
  const list = await request(app).get(url()).set(s);
  expect(list.body.meta.totalCredits).toBe(3);
  expect((await request(app).delete(`${url()}/TST301`).set(s)).status).toBe(204);
  expect((await request(app).get('/api/v1/courses/TST301')).body.data.enrolled).toBe(0);
});

test("a student cannot read another student's registrations", async () => {
  const res = await request(app).get(url('FA23-BCS-045')).set(auth.bearer(auth.student(me)));
  expect(res.status).toBe(403);
});
