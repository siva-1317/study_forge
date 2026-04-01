const { Pinecone } = require('@pinecone-database/pinecone');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const FileData = require('../models/File');

// Load API keys
const hasPinecone = Boolean(process.env.PINECONE_API_KEY);
const hasGemini = Boolean(process.env.GOOGLE_API_KEY);
const pc = hasPinecone ? new Pinecone({ apiKey: process.env.PINECONE_API_KEY }) : null;
const genAI = hasGemini ? new GoogleGenerativeAI(process.env.GOOGLE_API_KEY) : null;
const index = hasPinecone ? pc.Index(process.env.PINECONE_INDEX_NAME || 'study-forge-index') : null;

const chunkText = (text, chunkSize = 1200, overlap = 200) => {
  const normalized = (text || '').replace(/\s+/g, ' ').trim();
  if (!normalized) return [];

  const chunks = [];
  let start = 0;
  while (start < normalized.length) {
    const end = Math.min(start + chunkSize, normalized.length);
    chunks.push(normalized.slice(start, end));
    if (end >= normalized.length) break;
    start = Math.max(end - overlap, start + 1);
  }

  return chunks;
};

const scoreChunk = (chunk, query) => {
  const queryTerms = query
    .toLowerCase()
    .split(/\W+/)
    .filter((term) => term.length > 2);

  const loweredChunk = chunk.toLowerCase();
  return queryTerms.reduce((score, term) => score + (loweredChunk.includes(term) ? 1 : 0), 0);
};

const generateEmbeddings = async (text) => {
  if (!genAI) {
    return null;
  }

  const model = genAI.getGenerativeModel({ model: "text-embedding-004" });
  const result = await model.embedContent(text);
  return result.embedding.values;
};

const upsertDocument = async (fileId, subjectId, textContent) => {
  const chunks = chunkText(textContent);

  await FileData.findByIdAndUpdate(fileId, {
    chunks,
    vectorId: hasPinecone && hasGemini ? `file_${fileId}` : null,
  });

  if (!index || !genAI || chunks.length === 0) {
    return chunks;
  }

  const vectors = [];
  for (let i = 0; i < chunks.length; i += 1) {
    const embedding = await generateEmbeddings(chunks[i]);
    if (!embedding) continue;

    vectors.push({
      id: `file_${fileId}_chunk_${i}`,
      values: embedding,
      metadata: {
        subjectId: subjectId.toString(),
        fileId: fileId.toString(),
        chunkIndex: i,
        content: chunks[i],
      },
    });
  }

  if (vectors.length > 0) {
    await index.upsert(vectors);
  }

  return chunks;
};

const deleteDocument = async (fileId, chunks = []) => {
  if (!index || !genAI) {
    return;
  }

  const ids = (chunks || []).map((_, indexValue) => `file_${fileId}_chunk_${indexValue}`);
  if (ids.length > 0) {
    await index.deleteMany(ids);
  }
};

const queryDocuments = async (subjectId, queryText, topK = 5) => {
  if (index && genAI) {
    const queryEmbedding = await generateEmbeddings(queryText);
    const queryResponse = await index.query({
      vector: queryEmbedding,
      topK,
      filter: { subjectId: subjectId.toString() },
      includeMetadata: true,
    });

    return queryResponse.matches.map((match) => ({
      score: match.score,
      content: match.metadata.content,
      fileId: match.metadata.fileId,
    }));
  }

  const files = await FileData.find({ subject: subjectId }).select('chunks textContent name');
  const scored = [];

  files.forEach((file) => {
    const sourceChunks = file.chunks?.length ? file.chunks : chunkText(file.textContent || '');
    sourceChunks.forEach((chunk) => {
      const score = scoreChunk(chunk, queryText);
      if (score > 0) {
        scored.push({
          score,
          content: chunk,
          fileId: file._id.toString(),
          fileName: file.name,
        });
      }
    });
  });

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
};

module.exports = { upsertDocument, queryDocuments, deleteDocument, chunkText };
