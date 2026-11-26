import QuestionRequest from '../models/QuestionRequest.js';

// POST /api/student/question-requests
export const submitQuestionRequest = async (req, res) => {
  try {
    const { question, options, correctAnswer, explanation, marks, subject, topic, difficulty } = req.body;
    const request = await QuestionRequest.create({
      submittedBy: req.user._id,
      question: question.trim(),
      options: options.map((o) => o.trim()),
      correctAnswer: Number(correctAnswer),
      explanation: explanation?.trim() || '',
      marks: marks !== undefined ? Number(marks) : 1,
      subject: subject?.trim() || '',
      topic: topic?.trim() || '',
      difficulty: difficulty || 'medium',
    });
    res.status(201).json({ success: true, message: 'Question submitted for review', request });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/student/question-requests
export const getMyQuestionRequests = async (req, res) => {
  try {
    const requests = await QuestionRequest.find({ submittedBy: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, requests });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
