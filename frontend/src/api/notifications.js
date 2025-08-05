import axiosInstance from './axiosInstance';

// Notifications API functions
export const notificationsAPI = {
  // Get user's notifications
  getMyNotifications: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return axiosInstance.get(`/notifications?${queryString}`);
  },

  // Get notification by ID
  getNotification: async (notificationId) => {
    return axiosInstance.get(`/notifications/${notificationId}`);
  },

  // Mark notification as read
  markAsRead: async (notificationId) => {
    return axiosInstance.patch(`/notifications/${notificationId}/read`);
  },

  // Mark all notifications as read
  markAllAsRead: async () => {
    return axiosInstance.patch('/notifications/mark-all-read');
  },

  // Delete notification
  deleteNotification: async (notificationId) => {
    return axiosInstance.delete(`/notifications/${notificationId}`);
  },

  // Get unread count
  getUnreadCount: async () => {
    return axiosInstance.get('/notifications/unread/count');
  },

  // Admin functions
  // Get all notifications (admin only)
  getAllNotifications: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return axiosInstance.get(`/notifications/all?${queryString}`);
  },

  // Send notification (admin only)
  sendNotification: async (notificationData) => {
    return axiosInstance.post('/notifications/send', notificationData);
  },

  // Send bulk notifications (admin only)
  sendBulkNotifications: async (notificationsData) => {
    return axiosInstance.post('/notifications/send-bulk', notificationsData);
  },

  // Update notification (admin only)
  updateNotification: async (notificationId, notificationData) => {
    return axiosInstance.put(`/notifications/${notificationId}`, notificationData);
  },

  // Delete notification (admin only)
  deleteNotificationAdmin: async (notificationId) => {
    return axiosInstance.delete(`/notifications/${notificationId}`);
  },

  // Get notification templates (admin only)
  getNotificationTemplates: async () => {
    return axiosInstance.get('/notifications/templates');
  },

  // Create notification template (admin only)
  createNotificationTemplate: async (templateData) => {
    return axiosInstance.post('/notifications/templates', templateData);
  },

  // Update notification template (admin only)
  updateNotificationTemplate: async (templateId, templateData) => {
    return axiosInstance.put(`/notifications/templates/${templateId}`, templateData);
  },

  // Delete notification template (admin only)
  deleteNotificationTemplate: async (templateId) => {
    return axiosInstance.delete(`/notifications/templates/${templateId}`);
  }
};

// Export individual functions for easier imports
export const {
  getMyNotifications,
  getNotification,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  getUnreadCount,
  getAllNotifications,
  sendNotification,
  sendBulkNotifications,
  updateNotification,
  deleteNotificationAdmin,
  getNotificationTemplates,
  createNotificationTemplate,
  updateNotificationTemplate,
  deleteNotificationTemplate
} = notificationsAPI; 