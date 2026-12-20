const Course = require('../models/course.model');
const Registration = require('../models/registration.model');
const { AppError, notFound } = require('../utils/AppError');
const { logger } = require('../utils/logger');

async function listFor(regNo) {
  const regs = await Registration.find({ regNo }).sort({ createdAt: 1 });
  const courses = await Course.find({ code: { $in: regs.map(r => r.courseCode) } });
  const byCode = new Map(courses.map(c => [c.code, c]));
  const data = regs.map(r => {
    const c = byCode.get(r.courseCode);
    return { regNo, courseCode: r.courseCode, title: c?.title ?? '(deleted course)',
      creditHours: c?.creditHours ?? 0, registeredAt: r.createdAt };
  });
  return { data, meta: { totalCredits: data.reduce((s, r) => s + r.creditHours, 0), count: data.length } };
}

async function register(regNo, courseCode) {
  if (!(await Course.exists({ code: courseCode }))) throw notFound('Course');
  if (await Registration.exists({ regNo, courseCode })) {
    throw new AppError(409, 'ALREADY_REGISTERED', `${regNo} is already registered for ${courseCode}`);
  }
  // atomic seat reservation: only succeeds while enrolled < capacity
  const course = await Course.findOneAndUpdate(
    { code: courseCode, $expr: { $lt: ['$enrolled', '$capacity'] } },
    { $inc: { enrolled: 1 } }, { new: true });
  if (!course) throw new AppError(409, 'COURSE_FULL', `${courseCode} has no seats left`);
  try {
    const reg = await Registration.create({ regNo, courseCode });
    logger.info({ event: 'db.registration.saved', regNo, courseCode }, 'db: registration persisted');
    return { regNo, courseCode, id: String(reg._id), enrolled: course.enrolled, capacity: course.capacity };
  } catch (err) {
    await Course.updateOne({ code: courseCode }, { $inc: { enrolled: -1 } }); // give the seat back
    if (err.code === 11000) throw new AppError(409, 'ALREADY_REGISTERED', `${regNo} is already registered for ${courseCode}`);
    throw err;
  }
}

async function drop(regNo, courseCode) {
  const res = await Registration.deleteOne({ regNo, courseCode });
  if (res.deletedCount === 0) throw notFound('Registration');
  await Course.updateOne({ code: courseCode, enrolled: { $gt: 0 } }, { $inc: { enrolled: -1 } });
  logger.info({ event: 'db.registration.deleted', regNo, courseCode }, 'db: registration deleted');
}

module.exports = { listFor, register, drop };
