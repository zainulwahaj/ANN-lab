// Lab 14.1: structured JSON logger with a correlation id carried by AsyncLocalStorage
const pino = require('pino');
const { AsyncLocalStorage } = require('node:async_hooks');

const als = new AsyncLocalStorage();
const lines = []; // captured log lines, used only by tests
const raw = [];   // the exact serialised text, so tests can grep it for secrets

const stream = process.env.NODE_ENV === 'test'
  ? { write: s => { raw.push(s); lines.push(JSON.parse(s)); } }
  : process.stdout;

const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  base: { service: 'crs-api' },
  redact: {
    paths: ['req.headers.authorization', 'headers.authorization', 'authorization',
      'password', '*.password', 'accessToken', '*.accessToken', 'token'],
    censor: '[REDACTED]',
  },
  mixin() { // runs on every log call
    const store = als.getStore();
    return store ? { correlationId: store.correlationId } : {};
  },
}, stream);

module.exports = { logger, als, lines, raw };
