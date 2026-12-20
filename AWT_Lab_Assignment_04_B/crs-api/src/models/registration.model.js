const { Schema, model } = require('mongoose');

const registrationSchema = new Schema({
  regNo: { type: String, required: true, index: true },
  courseCode: { type: String, required: true },
}, { timestamps: true, versionKey: false });

registrationSchema.index({ regNo: 1, courseCode: 1 }, { unique: true });
registrationSchema.set('toJSON', { transform: (_d, r) => { r.id = String(r._id); delete r._id; return r; } });
module.exports = model('Registration', registrationSchema);
