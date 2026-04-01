const express = require('express');
const router = express.Router();
const {
  createSubject,
  getSubjects,
  getSubjectById,
  uploadFileToSubject,
  deleteSubjectFile,
  createStudyGuide,
  generateSubjectTest,
  listSubjectTests,
  submitSubjectTest,
} = require('../controllers/subjectController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/upload');

// Base path: /api/subjects
router.post('/', protect, createSubject);
router.get('/', protect, getSubjects);
router.get('/:subjectId', protect, getSubjectById);
router.post('/:subjectId/upload', protect, upload.single('file'), uploadFileToSubject);
router.delete('/:subjectId/files/:fileId', protect, deleteSubjectFile);
router.post('/:subjectId/study-guide', protect, createStudyGuide);
router.get('/:subjectId/tests', protect, listSubjectTests);
router.post('/:subjectId/tests', protect, generateSubjectTest);
router.post('/:subjectId/tests/:testId/submit', protect, submitSubjectTest);

module.exports = router;
