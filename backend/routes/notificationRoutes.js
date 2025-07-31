const express = require('express');
const {
  getUserNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  getNotificationHistory,
  sendRenewalNotification,
  createNotification
} = require('../controllers/notificationController');

const router = express.Router();

const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Protect all routes
router.use(protect);

// User routes
router.get('/', getUserNotifications);
router.get('/unread/count', getUnreadCount);
router.put('/:id/read', markAsRead);
router.put('/read-all', markAllAsRead);
router.delete('/:id', deleteNotification);

// Admin routes
router.use(authorize('admin'));
router.get('/history', getNotificationHistory);
router.post('/renewal', sendRenewalNotification);
router.post('/create', upload.single('image'), createNotification);

module.exports = router; 