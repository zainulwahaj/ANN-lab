import '@testing-library/jest-dom';

// jsdom has no fetch: install a stub that tests replace with jest.spyOn(global, 'fetch')
if (typeof globalThis.fetch !== 'function') {
  globalThis.fetch = (() => Promise.reject(new Error('fetch not mocked in this test'))) as typeof fetch;
}
