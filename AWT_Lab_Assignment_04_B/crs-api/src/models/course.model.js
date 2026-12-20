const { Schema, model } = require('mongoose');

const courseSchema = new Schema({
  code: { type: String, required: true, unique: true, immutable: true },
  title: { type: String, required: true },
  department: { type: String, required: true, index: true },
  creditHours: { type: Number, required: true },
  capacity: { type: Number, required: true },
  enrolled: { type: Number, default: 0 },
  instructor: { type: String, default: 'TBA' },
}, { timestamps: true, versionKey: false });

courseSchema.set('toJSON', { transform: (_d, r) => { delete r._id; return r; } });
module.exports = model('Course', courseSchema);
