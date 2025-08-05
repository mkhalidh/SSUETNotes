import axiosInstance from './axiosInstance';

// User API functions
export const userAPI = {
  // Get current user profile
  getCurrentUser: async () => {
    return axiosInstance.get('/users/me');
  },

  // Update user profile
  updateUserProfile: async (userData) => {
    return axiosInstance.put('/users/me', userData);
  },

  // Update profile image
  updateProfileImage: async (imageData) => {
    return axiosInstance.put('/users/profile-image', imageData);
  },

  // Update password
  updatePassword: async (currentPassword, newPassword) => {
    return axiosInstance.put('/users/updatepassword', {
      currentPassword,
      newPassword
    });
  },

  // Send OTP
  sendOtp: async (phoneNumber) => {
    return axiosInstance.post('/users/send-otp', { phoneNumber });
  },

  // Verify OTP
  verifyOtp: async (phoneNumber, otp) => {
    return axiosInstance.post('/users/verify-otp', { phoneNumber, otp });
  },

  // Send email OTP
  sendEmailOtp: async () => {
    return axiosInstance.post('/users/send-email-otp');
  },

  // Verify email OTP
  verifyEmailOtp: async (otp) => {
    return axiosInstance.post('/users/verify-email-otp', { otp });
  },

  // Get subscription status
  getSubscriptionStatus: async () => {
    return axiosInstance.get('/users/subscription-status');
  },

  // Update subscription
  updateSubscription: async (subscriptionData) => {
    return axiosInstance.put('/users/subscription', subscriptionData);
  },

  // Get saved content count
  getSavedContentCount: async () => {
    return axiosInstance.get('/users/saved/count');
  },

  // Track user activity
  trackUserActivity: async (activityData) => {
    return axiosInstance.post('/users/track-activity', activityData);
  },

  // Get user activity
  getUserActivity: async (userId) => {
    return axiosInstance.get(`/users/${userId}/activity`);
  },

  // Get user activity summary
  getUserActivitySummary: async (userId) => {
    return axiosInstance.get(`/users/${userId}/activity-summary`);
  },

  // Admin functions
  // Get all users (admin only)
  getAllUsers: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return axiosInstance.get(`/users?${queryString}`);
  },

  // Get advanced user list (admin only)
  getAdvancedUserList: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return axiosInstance.get(`/users/advanced?${queryString}`);
  },

  // Search users (admin only)
  searchUsers: async (searchParams = {}) => {
    const queryString = new URLSearchParams(searchParams).toString();
    return axiosInstance.get(`/users/search?${queryString}`);
  },

  // Get users by role (admin only)
  getUsersByRole: async (role) => {
    return axiosInstance.get(`/users/role/${role}`);
  },

  // Get specific user (admin only)
  getUserById: async (userId) => {
    return axiosInstance.get(`/users/${userId}`);
  },

  // Update user subscription (admin only)
  updateUserSubscription: async (userId, subscriptionData) => {
    return axiosInstance.put(`/users/${userId}/subscription`, subscriptionData);
  },

  // Bulk user actions (admin only)
  bulkUserActions: async (actions) => {
    return axiosInstance.post('/users/bulk', actions);
  },

  // Get inactive users (admin only)
  getInactiveUsers: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return axiosInstance.get(`/users/inactive?${queryString}`);
  },

  // Get active users today (admin only)
  getActiveUsersToday: async () => {
    return axiosInstance.get('/users/active-today');
  }
};

// Export individual functions for easier imports
export const {
  getCurrentUser,
  updateUserProfile,
  updateProfileImage,
  updatePassword,
  sendOtp,
  verifyOtp,
  sendEmailOtp,
  verifyEmailOtp,
  getSubscriptionStatus,
  updateSubscription,
  getSavedContentCount,
  trackUserActivity,
  getUserActivity,
  getUserActivitySummary,
  getAllUsers,
  getAdvancedUserList,
  searchUsers,
  getUsersByRole,
  getUserById,
  updateUserSubscription,
  bulkUserActions,
  getInactiveUsers,
  getActiveUsersToday
} = userAPI; 