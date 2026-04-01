const mongoose = require('mongoose');

const testSchema = new mongoose.Schema({
  subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  questions: [{
    questionText: { type: String, required: true },
    type: { type: String, enum: ['MCQ', 'Short', 'Long'], default: 'MCQ' },
    options: [{ type: String }], // Only for MCQ
    correctAnswer: { type: String },
    marks: { type: Number, default: 2 },
  }],
  status: { type: String, enum: ['draft', 'completed', 'graded'], default: 'draft' },
  score: { type: Number },
  feedback: { type: String },
  timeLimit: { type: Number }, // in minutes
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Test', testSchema);
