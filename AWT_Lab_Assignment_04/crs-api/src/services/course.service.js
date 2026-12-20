const Course = require('../models/course.model');
const { AppError, notFound } = require('../utils/AppError');
const { logger } = require('../utils/logger');

async function list({ department, page = 1, limit = 20 }) {
  const filter = department ? { department } : {};
  const [data, total] = await Promise.all([
    Course.find(filter).sort({ code: 1 }).skip((page - 1) * limit).limit(limit),
    Course.countDocuments(filter),
  ]);
  return { data, meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) } };
}

async function get(code) {
  const course = await Course.findOne({ code });
  if (!course) throw notFound('Course');
  return course;
}

async function create(input) {
  if (await Course.exists({ code: input.code })) throw new AppError(409, 'DUPLICATE', 'Course code already exists');
  const course = await Course.create({ ...input, enrolled: 0 });
  // Lab 14.1: data-layer line; this code never sees req, yet carries the correlation id
  logger.info({ event: 'db.course.saved', code: course.code }, 'db: course persisted');
  return course;
}

async function update(code, changes) {
  const course = await Course.findOne({ code });
  if (!course) throw notFound('Course');
  if (changes.capacity !== undefined && changes.capacity < course.enrolled) {
    throw new AppError(422, 'VALIDATION_FAILED', 'Request body is invalid',
      [{ field: 'capacity', message: `capacity cannot be below enrolled (${course.enrolled})` }]);
  }
  Object.assign(course, changes);
  await course.save();
  logger.info({ event: 'db.course.updated', code, fields: Object.keys(changes) }, 'db: course updated');
  return course;
}

async function remove(code) {
  const res = await Course.deleteOne({ code });
  if (res.deletedCount === 0) throw notFound('Course');
  logger.info({ event: 'db.course.deleted', code }, 'db: course deleted');
}

module.exports = { list, get, create, update, remove };
