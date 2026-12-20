const { Schema, model } = require('mongoose');

const userSchema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['student', 'teacher', 'admin'], default: 'student' },
  regNo: { type: String },          // students only, e.g. FA23-BAI-058
  semester: { type: Number },
}, { timestamps: true, versionKey: false });

userSchema.set('toJSON', {
  transform: (_d, r) => { r.id = String(r._id); delete r._id; delete r.passwordHash; return r; },
});
module.exports = model('User', userSchema);
