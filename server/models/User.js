const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  settings: {
    explanationStyle: { type: String, default: 'Intermediate' }, // Beginner, Intermediate, Exam-Focused
    depthPreference: { type: String, default: 'Balanced' }, // Quick, Balanced, Deep
    languagePreference: { type: String, default: 'English' },
    outputFormat: { type: String, default: 'Bullet Points' }, // Summary, Bullet Points, Detailed
  },
  createdAt: { type: Date, default: Date.now },
});

// Hash password before saving
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

// Match password
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
