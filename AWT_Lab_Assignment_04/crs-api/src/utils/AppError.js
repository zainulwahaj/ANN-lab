// One error shape for the whole API: { error: { status, code, message, details? } }
class AppError extends Error {
  constructor(status, code, message, details) {
    super(message || code);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}
const notFound = (what = 'Resource') => new AppError(404, 'NOT_FOUND', `${what} not found`);
module.exports = { AppError, notFound };
