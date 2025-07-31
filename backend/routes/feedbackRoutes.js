const express = require('express');
const router = express.Router();
const feedbackController = require('../controllers/feedbackController');
const { protect, admin } = require('../middleware/auth');

// Student
router.post('/', protect, feedbackController.createFeedback);
router.get('/my', protect, feedbackController.getMyFeedbacks);
router.patch('/:id/helpful', protect, feedbackController.markReplyHelpful);

// Admin
router.get('/', protect, admin, feedbackController.getAllFeedbacks);
router.get('/analytics/stats', protect, admin, feedbackController.getFeedbackStats);
router.get('/:id', protect, feedbackController.getFeedbackById);
router.patch('/:id/status', protect, admin, feedbackController.updateFeedbackStatus);
router.post('/:id/reply', protect, admin, feedbackController.replyToFeedback);
router.patch('/:id/publish', protect, admin, feedbackController.publishFeedback);
router.delete('/:id', protect, admin, feedbackController.deleteFeedback);

module.exports = router; 