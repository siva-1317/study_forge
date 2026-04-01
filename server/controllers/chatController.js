const Chat = require('../models/Chat');
const User = require('../models/User');
const Subject = require('../models/Subject');
const { getAnswer } = require('../services/aiService');

const sendChat = async (req, res) => {
  const { subjectId } = req.params;
  const { message } = req.body;

  try {
    const subject = await Subject.findOne({ _id: subjectId, user: req.user._id });
    if (!subject) {
      return res.status(404).json({ message: 'Subject not found' });
    }

    const user = await User.findById(req.user._id);
    const style = user.settings.explanationStyle || 'Intermediate';

    // Get AI context-aware response
    const aiResponse = await getAnswer(subjectId, message, style);

    // Persist to MongoDB
    let chat = await Chat.findOne({ subject: subjectId, user: req.user._id });

    if (!chat) {
      chat = await Chat.create({
        subject: subjectId,
        user: req.user._id,
        messages: []
      });
    }

    chat.messages.push({ role: 'user', content: message });
    chat.messages.push({ role: 'assistant', content: aiResponse });
    chat.updatedAt = Date.now();
    await chat.save();

    res.status(200).json({ reply: aiResponse, chat });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getChatHistory = async (req, res) => {
  const { subjectId } = req.params;
  try {
    const subject = await Subject.findOne({ _id: subjectId, user: req.user._id });
    if (!subject) {
      return res.status(404).json({ message: 'Subject not found' });
    }

    const chat = await Chat.findOne({ subject: subjectId, user: req.user._id });
    res.json(chat ? chat.messages : []);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { sendChat, getChatHistory };
