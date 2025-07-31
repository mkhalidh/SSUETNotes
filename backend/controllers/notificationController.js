const Notification = require('../models/Notification');
const User = require('../models/User');
const Subscription = require('../models/Subscription');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');
const sendEmail = require('../utils/sendEmail');
const sendWhatsApp = require('../utils/sendWhatsApp');

/**
 * @desc    Get all notifications for admin
 * @route   GET /api/notifications/history
 * @access  Private/Admin
 */
exports.getNotificationHistory = asyncHandler(async (req, res, next) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 20;
  const startIndex = (page - 1) * limit;
  
  const notifications = await Notification.find()
    .sort({ createdAt: -1 })
    .skip(startIndex)
    .limit(limit)
    .populate({
      path: 'user',
      select: 'name email role'
    })
    .populate({
      path: 'createdBy',
      select: 'name email role'
    });
  
  const total = await Notification.countDocuments();
  
  res.status(200).json({
    success: true,
    count: notifications.length,
    total,
    pagination: {
      page,
      limit,
      pages: Math.ceil(total / limit)
    },
    data: notifications
  });
});

/**
 * @desc    Get user notifications
 * @route   GET /api/notifications
 * @access  Private
 */
exports.getUserNotifications = asyncHandler(async (req, res, next) => {
  const notifications = await Notification.find({
    $or: [
      { user: req.user.id },
      { targetRoles: req.user.role }
    ]
  })
    .sort({ createdAt: -1 })
    .populate({ path: 'user', select: 'name email role' })
    .populate({ path: 'createdBy', select: 'name email role' });

  res.status(200).json({
    success: true,
    count: notifications.length,
    data: notifications
  });
});

/**
 * @desc    Get unread notifications count
 * @route   GET /api/notifications/unread/count
 * @access  Private
 */
exports.getUnreadCount = asyncHandler(async (req, res, next) => {
  const userId = req.user.id;
  const userRole = req.user.role;
  // Unread if:
  // - user is the direct target and not read
  // - OR notification is for a role and user hasn't read it
  const count = await Notification.countDocuments({
    $and: [
      {
        $or: [
          { user: userId },
          { targetRoles: userRole }
        ]
      },
      { readBy: { $ne: userId } }
    ]
  });
  res.status(200).json({
    success: true,
    data: { count }
  });
});

/**
 * @desc    Mark notification as read (per user)
 * @route   PUT /api/notifications/:id/read
 * @access  Private
 */
exports.markAsRead = asyncHandler(async (req, res, next) => {
  const notification = await Notification.findById(req.params.id);
  if (!notification) {
    return next(new ErrorResponse(`Notification not found with id of ${req.params.id}`, 404));
  }
  // Only allow if user is the target or in targetRoles
  if (
    notification.user && notification.user.toString() !== req.user.id &&
    !(notification.targetRoles && notification.targetRoles.includes(req.user.role))
  ) {
    return next(new ErrorResponse(`User not authorized to access this notification`, 401));
  }
  // Add user to readBy if not already present
  if (!notification.readBy.includes(req.user._id)) {
    notification.readBy.push(req.user._id);
    await notification.save();
  }
  res.status(200).json({
    success: true,
    data: notification
  });
});

/**
 * @desc    Mark all notifications as read
 * @route   PUT /api/notifications/read-all
 * @access  Private
 */
exports.markAllAsRead = asyncHandler(async (req, res, next) => {
  await Notification.markAllAsRead(req.user.id);
  
  res.status(200).json({
    success: true,
    message: 'All notifications marked as read'
  });
});

/**
 * @desc    Send renewal notification
 * @route   POST /api/notifications/renewal
 * @access  Private/Admin
 */
exports.sendRenewalNotification = asyncHandler(async (req, res, next) => {
  const { userId, subscriptionId, message } = req.body;
  
  if (!userId || !subscriptionId) {
    return next(new ErrorResponse('Please provide user ID and subscription ID', 400));
  }
  
  // Check if user exists
  const user = await User.findById(userId);
  if (!user) {
    return next(new ErrorResponse(`User not found with id of ${userId}`, 404));
  }
  
  // Check if subscription exists
  const subscription = await Subscription.findById(subscriptionId);
  if (!subscription) {
    return next(new ErrorResponse(`Subscription not found with id of ${subscriptionId}`, 404));
  }
  
  // Create notification
  const notification = await Notification.create({
    user: userId,
    subscription: subscriptionId,
    type: 'renewal',
    message: message || 'Your subscription is expiring soon. Please renew to continue enjoying our services.',
    actionUrl: '/student-dashboard.html#subscription',
    sent: {
      inApp: true
    }
  });

  // Emit real-time notification via Socket.IO
  const io = req.app.get('io');
  if (io) {
    if (notification.user) {
      console.log('Emitting new-notification to', notification.user.toString(), notification);
      io.to(notification.user.toString()).emit('new-notification', notification);
    }
    if (notification.targetRoles && notification.targetRoles.length > 0) {
      notification.targetRoles.forEach(role => {
        console.log('Emitting new-notification to role', role, notification);
        io.to(role).emit('new-notification', notification);
      });
    }
  }
  
  // Send email notification if user has email
  if (user.email) {
    try {
      await sendEmail({
        email: user.email,
        subject: 'Subscription Renewal Reminder',
        message: `Hello ${user.name},\n\n${notification.message}\n\nYour subscription expires on ${new Date(subscription.endDate).toLocaleDateString()}.\n\nThank you for using our service!`
      });
      
      notification.sent.email = true;
      await notification.save();
    } catch (err) {
      console.error('Error sending email notification:', err);
    }
  }
  
  // Send WhatsApp notification if user has phone
  if (user.phone) {
    try {
      await sendWhatsApp({
        to: user.phone,
        body: `Hello ${user.name}, ${notification.message} Your subscription expires on ${new Date(subscription.endDate).toLocaleDateString()}.`
      });
      
      notification.sent.whatsapp = true;
      await notification.save();
    } catch (err) {
      console.error('Error sending WhatsApp notification:', err);
    }
  }
  
  res.status(200).json({
    success: true,
    data: notification
  });
});

/**
 * @desc    Delete notification
 * @route   DELETE /api/notifications/:id
 * @access  Private
 */
exports.deleteNotification = asyncHandler(async (req, res, next) => {
  const notification = await Notification.findById(req.params.id);
  
  if (!notification) {
    return next(new ErrorResponse(`Notification not found with id of ${req.params.id}`, 404));
  }
  
  // Make sure notification belongs to user or user is admin
  if (notification.user.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(new ErrorResponse(`User not authorized to delete this notification`, 401));
  }
  
  await notification.remove();
  
  res.status(200).json({
    success: true,
    data: {}
  });
}); 

/**
 * @desc    Create notification with image and target roles
 * @route   POST /api/notifications/create
 * @access  Private/Admin
 */
exports.createNotification = asyncHandler(async (req, res, next) => {
  const { subject, message, targetRoles } = req.body;
  if (!subject || !message || !targetRoles || !Array.isArray(targetRoles) || targetRoles.length === 0) {
    return res.status(400).json({ success: false, error: 'Subject, message, and at least one target role are required.' });
  }
  let imageUrl = null;
  if (req.file) {
    imageUrl = `/uploads/notifications/${req.file.filename}`;
  }
  const notification = await Notification.create({
    subject,
    message,
    targetRoles,
    imageUrl,
    createdBy: req.user._id
  });
  console.log('Created notification:', notification);
  // Emit real-time notification via Socket.IO
  const io = req.app.get('io');
  if (io && notification.targetRoles && notification.targetRoles.length > 0) {
    notification.targetRoles.forEach(role => {
      console.log('Emitting new-notification to role', role, notification);
      io.to(role).emit('new-notification', notification);
    });
  }
  res.status(201).json({ success: true, data: notification });
}); 