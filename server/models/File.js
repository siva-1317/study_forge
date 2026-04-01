const mongoose = require('mongoose');

const fileSchema = new mongoose.Schema({
  subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
  name: { type: String, required: true },
  type: { type: String }, // pdf, docx, image
  url: { type: String },
  textContent: { type: String }, // Extracted text
  vectorId: { type: String }, // ID in Pinecone for RAG retrieval
  chunks: [{ type: String }],
  metadata: {
    pages: { type: Number },
    analysisStatus: { type: String, enum: ['pending', 'analyzing', 'completed'], default: 'pending' },
  },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('File', fileSchema);
