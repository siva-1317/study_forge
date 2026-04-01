const mongoose = require('mongoose');

const chatSchema = new mongoose.Schema({
  subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  messages: [{
    role: { type: String, enum: ['user', 'assistant'], required: true },
    content: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    context: { 
      type: String, 
      enum: ['general', 'document-specific', 'image-analysis'], 
      default: 'general' 
    },
    referenceFiles: [{ type: mongoose.Schema.Types.ObjectId, ref: 'File' }],
  }],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Chat', chatSchema);
