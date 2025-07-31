const mongoose = require('mongoose');

const FeedbackSchema = new mongoose.Schema({
  feedbackId: { type: String, unique: true }, // e.g., FB-0023
  topic: { type: String, required: true },
  subject: { type: String },
  message: { type: String, required: true },
  referenceFeedbackId: { type: String }, // For replies
  status: { type: String, enum: ['Pending', 'Seen', 'Replied', 'Published'], default: 'Pending' },
  student: {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: String,
    email: String,
    phone: String,
    whatsapp: String,
    subscriptionStatus: String,
    profileImage: String,
    profileImageUrl: String,
    username: String,
  },
  adminReply: {
    topic: String,
    email: String,
    message: String,
    repliedAt: Date,
    helpful: { type: Boolean, default: false }
  },
  published: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Feedback', FeedbackSchema); 