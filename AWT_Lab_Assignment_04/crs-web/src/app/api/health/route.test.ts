/** @jest-environment node */
// Lab 14.5 contrast: a Next.js route handler is a plain function over Request/Response, so no server is needed
import { GET } from './route';

afterEach(() => jest.restoreAllMocks());

test('health route reports down when the API is unreachable', async () => {
  jest.spyOn(global, 'fetch').mockRejectedValue(new Error('refused'));
  const res = await GET();
  expect(res.status).toBe(503);
  expect((await res.json()).status).toBe('down');
});

test('health route reports ok when the API answers', async () => {
  jest.spyOn(global, 'fetch').mockResolvedValue(new Response('{}', { status: 200 }));
  const res = await GET();
  expect(res.status).toBe(200);
  expect(await res.json()).toEqual({ status: 'ok', api: 200 });
});
