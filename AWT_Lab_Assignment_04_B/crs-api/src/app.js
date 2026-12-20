const express = require('express');
const mongoose = require('mongoose');
const correlation = require('./middleware/correlation');
const { notFoundRoute, errorHandler } = require('./middleware/error');

// Express app factory (Lab 1, async since Lab 3). Tests call it directly: no port is opened.
async function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(correlation); // must be first: everything after it logs with the correlation id
  app.use(express.json({ limit: '100kb' }));

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', db: mongoose.connection.readyState === 1 ? 'up' : 'down', uptime: process.uptime() });
  });

  // used by Lab 14 Task 3 to prove that unhandled errors are logged with the request's correlation id
  if (process.env.NODE_ENV === 'test') {
    app.get('/__test/boom', async () => { throw new Error('boom: simulated failure'); });
  }

  app.use('/api/auth', require('./routes/auth.routes'));
  app.use('/api/v1/courses', require('./routes/courses.routes'));
  app.use('/api/v1/students/:regNo/registrations', require('./routes/registrations.routes'));
  app.use('/api/v1/users', require('./routes/users.routes'));

  app.use(notFoundRoute);
  app.use(errorHandler);
  return app;
}

module.exports = createApp;
