const mongoose = require('mongoose');

const NotificationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false
  },
  subscription: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Subscription'
  },
  type: {
    type: String,
    enum: ['renewal', 'expiration', 'payment', 'system', 'content'],
    default: 'system'
  },
  subject: {
    type: String,
    required: true
  },
  message: {
    type: String,
    required: true
  },
  read: {
    type: Boolean,
    default: false
  },
  readBy: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  actionUrl: {
    type: String
  },
  sent: {
    email: {
      type: Boolean,
      default: false
    },
    inApp: {
      type: Boolean,
      default: true
    },
    whatsapp: {
      type: Boolean,
      default: false
    }
  },
  imageUrl: {
    type: String
  },
  targetRoles: [{
    type: String,
    enum: ['student', 'teacher', 'admin']
  }],
  timestamp: {
    type: Date,
    default: Date.now
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Find all unread notifications for a user
NotificationSchema.statics.findUnreadByUser = function(userId) {
  return this.find({ 
    user: userId, 
    read: false 
  })
  .sort({ createdAt: -1 });
};

// Find all notifications for a user
NotificationSchema.statics.findByUser = function(userId, limit = 20) {
  return this.find({ user: userId })
    .sort({ createdAt: -1 })
    .limit(limit);
};

// Mark notification as read
NotificationSchema.methods.markAsRead = async function() {
  this.read = true;
  return this.save();
};

// Mark all notifications as read for a user
NotificationSchema.statics.markAllAsRead = function(userId) {
  return this.updateMany(
    { user: userId, read: false },
    { read: true }
  );
};

module.exports = mongoose.model('Notification', NotificationSchema); 