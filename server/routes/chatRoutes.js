const express = require('express');
const router = express.Router();
const { sendChat, getChatHistory } = require('../controllers/chatController');
const { protect } = require('../middleware/authMiddleware');

// Base path: /api/chats
router.post('/:subjectId', protect, sendChat);
router.get('/:subjectId', protect, getChatHistory);

module.exports = router;
