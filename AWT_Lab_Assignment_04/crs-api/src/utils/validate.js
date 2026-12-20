// Tiny declarative validator -> 422 VALIDATION_FAILED with one entry per bad field
const { AppError } = require('./AppError');

const rules = {
  course: {
    code: { type: 'string', pattern: /^[A-Z]{3}\d{3}$/, msg: 'code must look like CSC337' },
    title: { type: 'string', min: 3, max: 120, msg: 'title must be 3-120 characters' },
    department: { type: 'string', min: 2, max: 10, msg: 'department must be 2-10 characters' },
    creditHours: { type: 'integer', minV: 1, maxV: 4, msg: 'creditHours must be an integer 1-4' },
    capacity: { type: 'integer', minV: 1, maxV: 500, msg: 'capacity must be an integer 1-500' },
    instructor: { type: 'string', min: 1, max: 80, optional: true, msg: 'instructor must be 1-80 characters' },
  },
};

function check(rule, v) {
  if (rule.type === 'string') {
    if (typeof v !== 'string') return false;
    if (rule.min && v.trim().length < rule.min) return false;
    if (rule.max && v.length > rule.max) return false;
    if (rule.pattern && !rule.pattern.test(v)) return false;
    return true;
  }
  if (rule.type === 'integer') {
    return Number.isInteger(v) && v >= rule.minV && v <= rule.maxV;
  }
  return true;
}

// partial = true for PATCH (only supplied fields are checked)
function validate(schemaName, body, { partial = false } = {}) {
  const schema = rules[schemaName];
  const details = [];
  const clean = {};
  if (!body || typeof body !== 'object' || Array.isArray(body)) body = {};
  for (const [field, rule] of Object.entries(schema)) {
    const present = body[field] !== undefined;
    if (!present) {
      if (!partial && !rule.optional) details.push({ field, message: `${field} is required` });
      continue;
    }
    if (!check(rule, body[field])) details.push({ field, message: rule.msg });
    else clean[field] = typeof body[field] === 'string' ? body[field].trim() : body[field];
  }
  if (details.length) throw new AppError(422, 'VALIDATION_FAILED', 'Request body is invalid', details);
  return clean; // only whitelisted fields: blocks mass assignment (e.g. enrolled)
}

module.exports = { validate };
