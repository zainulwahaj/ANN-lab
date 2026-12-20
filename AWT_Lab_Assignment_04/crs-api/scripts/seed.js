// Seed users and courses (Lab 5 seed script). Run: npm run seed
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const Course = require('../src/models/course.model');
const User = require('../src/models/user.model');
const Registration = require('../src/models/registration.model');

const courses = [
  { code: 'CSC336', title: 'Web Technologies', department: 'CS', creditHours: 3, capacity: 40, enrolled: 12, instructor: 'Dr. Ahmed' },
  { code: 'CSC337', title: 'Advanced Web Technologies', department: 'CS', creditHours: 3, capacity: 40, enrolled: 33, instructor: 'Dr. Khan' },
  { code: 'CSC354', title: 'Machine Learning', department: 'CS', creditHours: 3, capacity: 35, enrolled: 30, instructor: 'Dr. Raza' },
  { code: 'AIC365', title: 'Natural Language Processing', department: 'AI', creditHours: 3, capacity: 30, enrolled: 18, instructor: 'Mr. Tanveer Ahmed' },
  { code: 'AIC371', title: 'Artificial Neural Networks', department: 'AI', creditHours: 3, capacity: 30, enrolled: 25, instructor: 'Dr. Saleem' },
  { code: 'SEN310', title: 'Software Quality Engineering', department: 'SE', creditHours: 3, capacity: 45, enrolled: 20, instructor: 'Dr. Iqbal' },
  { code: 'MTH262', title: 'Statistics and Probability', department: 'MTH', creditHours: 3, capacity: 60, enrolled: 41, instructor: 'Dr. Nadeem' },
  { code: 'HUM110', title: 'Islamic Studies', department: 'HUM', creditHours: 2, capacity: 80, enrolled: 52, instructor: 'Dr. Farooq' },
  { code: 'CSC999', title: 'Capstone Seminar (full)', department: 'CS', creditHours: 1, capacity: 20, enrolled: 20, instructor: 'Dr. Akbar' },
];

const users = [
  { name: 'Zain Ul Wahaj', email: 'zain@example.com', role: 'student', regNo: 'FA23-BAI-058', semester: 7 },
  { name: 'Ali Hassan', email: 'ali@example.com', role: 'student', regNo: 'FA23-BCS-045', semester: 7 },
  { name: 'Sara Teacher', email: 'teacher@example.com', role: 'teacher' },
  { name: 'Admin User', email: 'admin@example.com', role: 'admin' },
];

async function seed() {
  const passwordHash = await bcrypt.hash('password123', 10);
  await Promise.all([Course.deleteMany({}), User.deleteMany({}), Registration.deleteMany({})]);
  await Course.insertMany(courses);
  await User.insertMany(users.map(u => ({ ...u, passwordHash })));
  // Zain starts with two registrations so the dashboard is not empty
  await Registration.insertMany([{ regNo: 'FA23-BAI-058', courseCode: 'AIC365' }, { regNo: 'FA23-BAI-058', courseCode: 'CSC337' }]);
  console.log(`seeded ${courses.length} courses and ${users.length} users`);
}

if (require.main === module) {
  require('dotenv').config({ quiet: true });
  mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/crs')
    .then(seed).then(() => mongoose.disconnect())
    .catch(e => { console.error(e); process.exit(1); });
}
module.exports = { seed, courses, users };
