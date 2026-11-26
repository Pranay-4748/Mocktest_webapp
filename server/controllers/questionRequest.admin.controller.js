import QuestionRequest from '../models/QuestionRequest.js';
import Question from '../models/Question.js';

// GET /api/admin/question-requests?status=pending
export const getQuestionRequests = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = status ? { status } : {};
    const requests = await QuestionRequest.find(filter)
      .populate('submittedBy', 'name email')
      .sort({ createdAt: -1 });
    res.json({ success: true, requests });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/admin/question-requests/:id/approve
export const approveQuestionRequest = async (req, res) => {
  try {
    const request = await QuestionRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: 'Request not found' });
    if (request.status !== 'pending') return res.status(400).json({ message: 'Request already reviewed' });

    // Create the actual question in the bank
    await Question.create({
      testIds: [],
      createdBy: req.admin._id,
      question: request.question,
      options: request.options,
      correctAnswer: request.correctAnswer,
      explanation: request.explanation,
      marks: request.marks,
      subject: request.subject,
      topic: request.topic,
      difficulty: request.difficulty,
    });

    request.status = 'approved';
    request.reviewedBy = req.admin._id;
    request.adminNote = req.body.adminNote?.trim() || '';
    await request.save();

    res.json({ success: true, message: 'Question approved and added to bank' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/admin/question-requests/:id/reject
export const rejectQuestionRequest = async (req, res) => {
  try {
    const request = await QuestionRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: 'Request not found' });
    if (request.status !== 'pending') return res.status(400).json({ message: 'Request already reviewed' });

    request.status = 'rejected';
    request.reviewedBy = req.admin._id;
    request.adminNote = req.body.adminNote?.trim() || '';
    await request.save();

    res.json({ success: true, message: 'Question request rejected' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
