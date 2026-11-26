import mongoose from 'mongoose';

const questionRequestSchema = new mongoose.Schema(
  {
    submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    question:    { type: String, required: true, trim: true, minlength: 5 },
    options:     {
      type: [String],
      validate: { validator: (arr) => arr.length >= 2 && arr.length <= 6, message: 'Options must have 2–6 items' },
      required: true,
    },
    correctAnswer: {
      type: Number, required: true, min: 0,
      validate: { validator: function (v) { return v < this.options.length; }, message: 'Correct answer index out of range' },
    },
    explanation: { type: String, trim: true, default: '' },
    marks:       { type: Number, default: 1, min: 0 },
    subject:     { type: String, trim: true, default: '' },
    topic:       { type: String, trim: true, default: '' },
    difficulty:  { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
    status:      { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    adminNote:   { type: String, trim: true, default: '' },
    reviewedBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null },
  },
  { timestamps: true }
);

export default mongoose.model('QuestionRequest', questionRequestSchema);
