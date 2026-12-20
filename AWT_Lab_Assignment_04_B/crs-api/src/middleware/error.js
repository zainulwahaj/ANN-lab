const { logger } = require('../utils/logger');

function notFoundRoute(req, res) {
  res.status(404).json({ error: { status: 404, code: 'NOT_FOUND', message: `No route ${req.method} ${req.path}` } });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, _next) {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { status: 400, code: 'BAD_JSON', message: 'Malformed JSON body' } });
  }
  if (err.status && err.code) {
    const body = { status: err.status, code: err.code, message: err.message };
    if (err.details) body.details = err.details;
    if (err.status >= 500) logger.error({ err }, 'request failed');
    return res.status(err.status).json({ error: body });
  }
  if (err.code === 11000) {
    return res.status(409).json({ error: { status: 409, code: 'DUPLICATE', message: 'Resource already exists' } });
  }
  logger.error({ err: { message: err.message, stack: err.stack } }, 'unhandled error');
  res.status(500).json({ error: { status: 500, code: 'INTERNAL', message: 'Internal server error' } });
}

module.exports = { notFoundRoute, errorHandler };
