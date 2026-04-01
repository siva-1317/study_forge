const fs = require('fs');
const { PDFParse } = require('pdf-parse');
const mammoth = require('mammoth');
const { GoogleGenerativeAI } = require('@google/generative-ai');

// Load API Key for Gemini Vision
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);

const extractTextFromPDF = async (filePath) => {
  const dataBuffer = fs.readFileSync(filePath);
  const parser = new PDFParse({ data: dataBuffer });

  try {
    const data = await parser.getText();
    return data.text;
  } finally {
    await parser.destroy();
  }
};

const extractTextFromDOCX = async (filePath) => {
  const dataBuffer = fs.readFileSync(filePath);
  const data = await mammoth.extractRawText({ buffer: dataBuffer });
  return data.value;
};

const extractContentFromImage = async (filePath, mimeType) => {
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
  const imageData = fs.readFileSync(filePath).toString('base64');
  
  const prompt = "Please analyze this image from a study material. Extract all text, explain any diagrams, and summarize the key concepts in a structured way.";
  
  const result = await model.generateContent([
    prompt,
    { inlineData: { data: imageData, mimeType } }
  ]);
  
  return result.response.text();
};

const processFile = async (file) => {
  const { path: filePath, mimetype, originalname } = file;
  let textContent = '';

  try {
    if (mimetype === 'application/pdf') {
      textContent = await extractTextFromPDF(filePath);
    } else if (mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      textContent = await extractTextFromDOCX(filePath);
    } else if (mimetype.startsWith('image/')) {
      textContent = await extractContentFromImage(filePath, mimetype);
    } else {
      throw new Error('Unsupported file type');
    }

    if (!textContent || !textContent.trim()) {
      throw new Error('No readable study content could be extracted from this file');
    }

    return {
      status: 'success',
      textContent,
      fileName: originalname,
      fileType: mimetype,
    };
  } catch (error) {
    console.error('File Processing Error:', error);
    return { status: 'error', message: error.message };
  }
};

module.exports = { processFile };
