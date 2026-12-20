// Lab 13 Task 1: data-hook success and failure with a mocked network and a fresh client per test
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { useCourses } from './hooks';

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
    {children}
  </QueryClientProvider>
);
const json = (body: unknown, status = 200) =>
  ({ ok: status >= 200 && status < 300, status, json: async () => body }) as Response;

afterEach(() => jest.restoreAllMocks());

test('success: returns the courses and requests the filtered, paginated URL', async () => {
  const fetchSpy = jest.spyOn(global, 'fetch').mockResolvedValue(json({
    data: [{ code: 'CSC337', title: 'Advanced Web', department: 'CS', creditHours: 3, enrolled: 1, capacity: 40 }],
    meta: { page: 2, limit: 10, total: 11, totalPages: 2 } }));
  const { result } = renderHook(() => useCourses('CS', 2), { wrapper });
  await waitFor(() => expect(result.current.isSuccess).toBe(true));
  expect(result.current.data?.data[0].code).toBe('CSC337');
  expect(fetchSpy).toHaveBeenCalledWith('/crs/api/v1/courses?page=2&limit=10&department=CS');
});

test('failure: an API 500 puts the query in the error state with the status in the message', async () => {
  jest.spyOn(global, 'fetch').mockResolvedValue(json({ error: { code: 'INTERNAL' } }, 500));
  const { result } = renderHook(() => useCourses(null, 1), { wrapper });
  await waitFor(() => expect(result.current.isError).toBe(true));
  expect(result.current.error?.message).toBe('API 500');
});
