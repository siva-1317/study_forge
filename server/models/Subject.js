const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  description: { type: String },
  icon: { type: String, default: 'Book' },
  files: [{ type: mongoose.Schema.Types.ObjectId, ref: 'File' }],
  lastStudyGuide: { type: String },
  lastMockTestId: { type: mongoose.Schema.Types.ObjectId, ref: 'Test' },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Subject', subjectSchema);
