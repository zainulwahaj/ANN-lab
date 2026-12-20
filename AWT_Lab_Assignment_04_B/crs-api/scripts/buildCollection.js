// Activity 14.3 + Graded Tasks 1 & 2: build the Postman collection by script -> node scripts/buildCollection.js
const fs = require('node:fs');
const test = (...lines) => ({ listen: 'test', script: { type: 'text/javascript', exec: lines } });
const req = (name, method, path, { body, auth = true, token = 'token', tests = [] } = {}) => ({
  name,
  event: [test(...tests)],
  request: {
    method,
    header: [{ key: 'Content-Type', value: 'application/json' },
      ...(auth ? [{ key: 'Authorization', value: `Bearer {{${token}}}` }] : [])],
    url: { raw: `{{baseUrl}}${path}`, host: ['{{baseUrl}}'], path: path.split('/').filter(Boolean) },
    ...(body ? { body: { mode: 'raw', raw: JSON.stringify(body) } } : {}),
  },
});
const status = n => `pm.test('status ${n}', () => pm.response.to.have.status(${n}));`;
const code = c => `pm.test('error ${c}', () => pm.expect(pm.response.json().error.code).to.eql('${c}'));`;
const good = { code: 'PMN101', title: 'Postman Course', department: 'CS', creditHours: 3, capacity: 30 };

const collection = {
  info: { name: 'CRS API (FA23-BAI-058)', schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json' },
  event: [test( // collection-level checks run for every request
    "pm.test('has correlation id header', () => pm.response.to.have.header('x-correlation-id'));",
    "pm.test('under 500 ms', () => pm.expect(pm.response.responseTime).to.be.below(500));")],
  item: [
    { name: '01_Success', item: [
      req('Health', 'GET', '/health', { auth: false, tests: [status(200)] }),
      req('Login as teacher (saves token)', 'POST', '/api/auth/login', { auth: false,
        body: { email: '{{teacherEmail}}', password: '{{teacherPassword}}' },
        tests: [status(200), "pm.environment.set('token', pm.response.json().accessToken);"] }),
      req('Login as student (saves studentToken)', 'POST', '/api/auth/login', { auth: false,
        body: { email: '{{studentEmail}}', password: '{{studentPassword}}' },
        tests: [status(200), "pm.environment.set('studentToken', pm.response.json().accessToken);"] }),
      req('List courses', 'GET', '/api/v1/courses', { auth: false, tests: [status(200)] }),
      req('Create course', 'POST', '/api/v1/courses', { body: good,
        tests: [status(201), "pm.test('Location set', () => pm.response.to.have.header('Location'));"] }),
      // Task 1: happy path of GET one course
      req('Task1 - Get course by code', 'GET', '/api/v1/courses/PMN101', { auth: false, tests: [status(200),
        "pm.test('body is the course', () => { const d = pm.response.json().data; pm.expect(d.code).to.eql('PMN101'); pm.expect(d.enrolled).to.eql(0); });"] }),
      // Task 2: valid PATCH
      req('Task2 - PATCH valid change', 'PATCH', '/api/v1/courses/PMN101', { body: { title: 'Postman Course v2', capacity: 35 },
        tests: [status(200), "pm.test('title changed', () => pm.expect(pm.response.json().data.title).to.eql('Postman Course v2'));"] }),
    ] },
    { name: '02_Validation', item: [
      req('Missing fields', 'POST', '/api/v1/courses', { body: {}, tests: [status(422), code('VALIDATION_FAILED')] }),
      req('Wrong type', 'POST', '/api/v1/courses', { body: { ...good, code: 'PMN102', creditHours: 'x' }, tests: [status(422)] }),
      // Task 1: the 404 contract
      req('Task1 - Unknown course is 404 NOT_FOUND', 'GET', '/api/v1/courses/ZZZ999', { auth: false, tests: [status(404),
        "pm.test('exact 404 contract', () => { const e = pm.response.json().error; pm.expect(e.status).to.eql(404); pm.expect(e.code).to.eql('NOT_FOUND'); });"] }),
      // Task 2: PATCH matrix
      req('Task2 - PATCH code is READ_ONLY_FIELD', 'PATCH', '/api/v1/courses/PMN101', { body: { code: 'PMN999' },
        tests: [status(422), code('READ_ONLY_FIELD')] }),
      req('Task2 - PATCH unknown course is 404', 'PATCH', '/api/v1/courses/ZZZ999', { body: { title: 'Nobody Home' },
        tests: [status(404), code('NOT_FOUND')] }),
    ] },
    { name: '03_Auth', item: [
      req('No token', 'POST', '/api/v1/courses', { auth: false, body: good, tests: [status(401)] }),
      req('Malformed token', 'DELETE', '/api/v1/courses/PMN101', { auth: false, tests: [status(401)] }),
      req('Task2 - PATCH as student is 403', 'PATCH', '/api/v1/courses/PMN101', { token: 'studentToken',
        body: { title: 'Student Edit' }, tests: [status(403), code('FORBIDDEN')] }),
    ] },
    { name: '04_Cleanup', item: [
      req('Delete course', 'DELETE', '/api/v1/courses/PMN101', { tests: ["pm.test('204 or 403', () => pm.expect([204,403]).to.include(pm.response.code));"] }),
    ] },
  ],
};
fs.mkdirSync('postman', { recursive: true });
fs.writeFileSync('postman/crs.collection.json', JSON.stringify(collection, null, 2));
fs.writeFileSync('postman/local.env.json', JSON.stringify({ name: 'local', values: [
  { key: 'baseUrl', value: 'http://localhost:3000', enabled: true },
  { key: 'teacherEmail', value: 'teacher@example.com', enabled: true },
  { key: 'teacherPassword', value: 'password123', enabled: true },
  { key: 'studentEmail', value: 'zain@example.com', enabled: true },
  { key: 'studentPassword', value: 'password123', enabled: true },
  { key: 'token', value: '', enabled: true },
  { key: 'studentToken', value: '', enabled: true }] }, null, 2));
console.log('wrote postman/crs.collection.json and postman/local.env.json');
