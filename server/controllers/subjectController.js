const Subject = require('../models/Subject');
const FileData = require('../models/File');
const Test = require('../models/Test');
const User = require('../models/User');
const { processFile } = require('../services/fileProcessor');
const { upsertDocument, deleteDocument } = require('../services/vectorStore');
const { generateStudyGuide, generateMockTest, evaluateSubmission } = require('../services/aiService');
const fs = require('fs');
const path = require('path');

const ensureOwnedSubject = async (subjectId, userId) => {
  return Subject.findOne({ _id: subjectId, user: userId }).populate('files').populate('lastMockTestId');
};

const createSubject = async (req, res) => {
  try {
    const { name, description, icon } = req.body;
    const subject = await Subject.create({
      user: req.user._id,
      name,
      description,
      icon,
    });
    res.status(201).json(subject);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const getSubjects = async (req, res) => {
  try {
    const subjects = await Subject.find({ user: req.user._id }).populate('files');
    const formatted = subjects.map((subject) => ({
      ...subject.toObject(),
      stats: {
        fileCount: subject.files.length,
        totalCharacters: subject.files.reduce((sum, file) => sum + (file.textContent?.length || 0), 0),
      },
    }));
    res.json(formatted);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const getSubjectById = async (req, res) => {
  try {
    const subject = await ensureOwnedSubject(req.params.subjectId, req.user._id);
    if (!subject) {
      return res.status(404).json({ message: 'Subject not found' });
    }

    const tests = await Test.find({ subject: subject._id, user: req.user._id }).sort({ createdAt: -1 }).limit(10);
    const chatCount = 0;

    return res.json({
      ...subject.toObject(),
      tests,
      stats: {
        fileCount: subject.files.length,
        chatCount,
        totalCharacters: subject.files.reduce((sum, file) => sum + (file.textContent?.length || 0), 0),
      },
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const uploadFileToSubject = async (req, res) => {
  const { subjectId } = req.params;
  
  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded' });
  }

  try {
    const subject = await Subject.findOne({ _id: subjectId, user: req.user._id });
    if (!subject) return res.status(404).json({ message: 'Subject not found' });

    // Process file (Extract text/vision)
    const processed = await processFile(req.file);
    if (processed.status === 'error') throw new Error(processed.message);

    // Save metadata to MongoDB
    const newFile = await FileData.create({
      subject: subjectId,
      name: req.file.originalname,
      type: req.file.mimetype,
      url: `/uploads/${req.file.filename}`,
      textContent: processed.textContent,
      metadata: { analysisStatus: 'completed' },
    });

    // Upsert to Vector DB for RAG
    await upsertDocument(newFile._id, subjectId, processed.textContent);

    // Update subject with new file reference
    subject.files.push(newFile._id);
    await subject.save();

    res.status(200).json({ message: 'File uploaded and analyzed successfully', file: newFile });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteSubjectFile = async (req, res) => {
  try {
    const subject = await Subject.findOne({ _id: req.params.subjectId, user: req.user._id });
    if (!subject) {
      return res.status(404).json({ message: 'Subject not found' });
    }

    const file = await FileData.findOne({ _id: req.params.fileId, subject: subject._id });
    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    await deleteDocument(file._id, file.chunks || []);

    if (file.url) {
      const filePath = path.join(__dirname, '..', file.url.replace(/^\//, ''));
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    subject.files = subject.files.filter((fileId) => String(fileId) !== String(file._id));
    await subject.save();
    await FileData.findByIdAndDelete(file._id);

    return res.json({ message: 'File deleted successfully', fileId: req.params.fileId });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const createStudyGuide = async (req, res) => {
  try {
    const subject = await ensureOwnedSubject(req.params.subjectId, req.user._id);
    if (!subject) {
      return res.status(404).json({ message: 'Subject not found' });
    }

    const user = await User.findById(req.user._id);
    const guide = await generateStudyGuide(subject._id, {
      ...user.settings,
      ...req.body,
    });

    subject.lastStudyGuide = guide;
    await subject.save();

    return res.json({ studyGuide: guide });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const generateSubjectTest = async (req, res) => {
  try {
    const subject = await ensureOwnedSubject(req.params.subjectId, req.user._id);
    if (!subject) {
      return res.status(404).json({ message: 'Subject not found' });
    }

    const topic = req.body.topic || subject.name;
    const numQuestions = Number(req.body.numQuestions || 8);
    const timeLimit = Number(req.body.timeLimit || 20);
    const questions = await generateMockTest(subject._id, topic, numQuestions);

    const test = await Test.create({
      subject: subject._id,
      user: req.user._id,
      title: `${subject.name} Mock Test`,
      questions,
      timeLimit,
    });

    subject.lastMockTestId = test._id;
    await subject.save();

    return res.status(201).json(test);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const listSubjectTests = async (req, res) => {
  try {
    const subject = await ensureOwnedSubject(req.params.subjectId, req.user._id);
    if (!subject) {
      return res.status(404).json({ message: 'Subject not found' });
    }

    const tests = await Test.find({ subject: subject._id, user: req.user._id }).sort({ createdAt: -1 });
    return res.json(tests);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const submitSubjectTest = async (req, res) => {
  try {
    const subject = await ensureOwnedSubject(req.params.subjectId, req.user._id);
    if (!subject) {
      return res.status(404).json({ message: 'Subject not found' });
    }

    const test = await Test.findOne({
      _id: req.params.testId,
      subject: subject._id,
      user: req.user._id,
    });

    if (!test) {
      return res.status(404).json({ message: 'Test not found' });
    }

    const evaluation = evaluateSubmission(test.questions, req.body.answers || []);
    test.status = 'graded';
    test.score = evaluation.score;
    test.feedback = evaluation.feedback;
    await test.save();

    return res.json({
      ...evaluation,
      test,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createSubject,
  getSubjects,
  getSubjectById,
  uploadFileToSubject,
  deleteSubjectFile,
  createStudyGuide,
  generateSubjectTest,
  listSubjectTests,
  submitSubjectTest,
};
