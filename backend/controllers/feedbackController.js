const Feedback = require('../models/Feedback');
const User = require('../models/User');

// Helper to generate unique Feedback ID (e.g., FB-0023)
async function generateFeedbackId() {
  const count = await Feedback.countDocuments();
  return `FB-${(count + 1).toString().padStart(4, '0')}`;
}

// POST /feedback (Student)
exports.createFeedback = async (req, res) => {
  try {
    const user = req.user;
    const feedbackId = await generateFeedbackId();
    const {
      topic,
      subject,
      message,
      referenceFeedbackId
    } = req.body;
    const feedback = await Feedback.create({
      feedbackId,
      topic,
      subject,
      message,
      referenceFeedbackId,
      student: {
        userId: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone || '',
        whatsapp: user.whatsapp || user.phone || '',
        subscriptionStatus: (user.subscription && user.subscription.plan) ? user.subscription.plan : (user.subscriptionStatus || 'Free'),
        profileImage: user.profileImage || '',
        profileImageUrl: user.profileImageUrl || '',
        username: user.username || user.name || '',
      }
    });
    res.status(201).json({ success: true, data: feedback });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /feedbacks (Admin)
exports.getAllFeedbacks = async (req, res) => {
  try {
    const { status, feedbackId, subject, student } = req.query;
    let filter = {};
    if (status) filter.status = status;
    if (feedbackId) filter.feedbackId = feedbackId;
    if (subject) filter.subject = { $regex: subject, $options: 'i' };
    if (student) {
      filter.$or = [
        { 'student.name': { $regex: student, $options: 'i' } },
        { 'student.email': { $regex: student, $options: 'i' } },
        { 'student.username': { $regex: student, $options: 'i' } }
      ];
    }
    const feedbacks = await Feedback.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, data: feedbacks });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /feedbacks/my (Student)
exports.getMyFeedbacks = async (req, res) => {
  try {
    const feedbacks = await Feedback.find({ 'student.userId': req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, data: feedbacks });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /feedback/:id (Single)
exports.getFeedbackById = async (req, res) => {
  try {
    const feedback = await Feedback.findOne({ feedbackId: req.params.id });
    if (!feedback) return res.status(404).json({ success: false, message: 'Feedback not found' });
    res.json({ success: true, data: feedback });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /feedback/:id/status (Admin)
exports.updateFeedbackStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const feedback = await Feedback.findOneAndUpdate(
      { feedbackId: req.params.id },
      { status },
      { new: true }
    );
    if (!feedback) return res.status(404).json({ success: false, message: 'Feedback not found' });
    res.json({ success: true, data: feedback });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /feedback/:id/reply (Admin)
exports.replyToFeedback = async (req, res) => {
  try {
    const { topic, email, message } = req.body;
    const feedback = await Feedback.findOneAndUpdate(
      { feedbackId: req.params.id },
      {
        adminReply: {
          topic,
          email,
          message,
          repliedAt: new Date(),
          helpful: false
        },
        status: 'Replied'
      },
      { new: true }
    );
    if (!feedback) return res.status(404).json({ success: false, message: 'Feedback not found' });
    res.json({ success: true, data: feedback });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /feedback/:id (Admin)
exports.deleteFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.findOneAndDelete({ feedbackId: req.params.id });
    if (!feedback) return res.status(404).json({ success: false, message: 'Feedback not found' });
    res.json({ success: true, message: 'Feedback deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /feedback/:id/helpful (Student marks reply as helpful)
exports.markReplyHelpful = async (req, res) => {
  try {
    const feedback = await Feedback.findOneAndUpdate(
      { feedbackId: req.params.id, 'student.userId': req.user._id },
      { 'adminReply.helpful': true },
      { new: true }
    );
    if (!feedback) return res.status(404).json({ success: false, message: 'Feedback not found' });
    res.json({ success: true, data: feedback });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /feedback/:id/publish (Admin)
exports.publishFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.findOneAndUpdate(
      { feedbackId: req.params.id },
      { published: true, status: 'Published' },
      { new: true }
    );
    if (!feedback) return res.status(404).json({ success: false, message: 'Feedback not found' });
    res.json({ success: true, data: feedback });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /feedback/analytics/stats (Admin)
exports.getFeedbackStats = async (req, res) => {
  try {
    // Example: last 4 weeks, group by week
    const now = new Date();
    const fourWeeksAgo = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 28);
    const stats = await Feedback.aggregate([
      { $match: { createdAt: { $gte: fourWeeksAgo } } },
      {
        $group: {
          _id: { $isoWeek: '$createdAt' },
          total: { $sum: 1 },
          replied: { $sum: { $cond: [{ $eq: ['$status', 'Replied'] }, 1, 0] } },
          published: { $sum: { $cond: [{ $eq: ['$status', 'Published'] }, 1, 0] } },
          helpful: { $sum: { $cond: [{ $eq: ['$adminReply.helpful', true] }, 1, 0] } },
        }
      },
      { $sort: { '_id': 1 } }
    ]);
    res.json({ success: true, data: stats });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}; 