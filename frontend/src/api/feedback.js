import axiosInstance from './axiosInstance';

// Feedback API functions
export const feedbackAPI = {
  // Submit feedback
  submitFeedback: async (feedbackData) => {
    return axiosInstance.post('/feedback', feedbackData);
  },

  // Get user's feedback
  getMyFeedback: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return axiosInstance.get(`/feedback/my-feedback?${queryString}`);
  },

  // Get feedback by ID
  getFeedback: async (feedbackId) => {
    return axiosInstance.get(`/feedback/${feedbackId}`);
  },

  // Update feedback
  updateFeedback: async (feedbackId, feedbackData) => {
    return axiosInstance.put(`/feedback/${feedbackId}`, feedbackData);
  },

  // Delete feedback
  deleteFeedback: async (feedbackId) => {
    return axiosInstance.delete(`/feedback/${feedbackId}`);
  },

  // Admin functions
  // Get all feedback (admin only)
  getAllFeedback: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return axiosInstance.get(`/feedback?${queryString}`);
  },

  // Get feedback analytics (admin only)
  getFeedbackAnalytics: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return axiosInstance.get(`/feedback/analytics?${queryString}`);
  },

  // Respond to feedback (admin only)
  respondToFeedback: async (feedbackId, responseData) => {
    return axiosInstance.post(`/feedback/${feedbackId}/respond`, responseData);
  },

  // Update feedback status (admin only)
  updateFeedbackStatus: async (feedbackId, status) => {
    return axiosInstance.patch(`/feedback/${feedbackId}/status`, { status });
  },

  // Get feedback categories (admin only)
  getFeedbackCategories: async () => {
    return axiosInstance.get('/feedback/categories');
  },

  // Create feedback category (admin only)
  createFeedbackCategory: async (categoryData) => {
    return axiosInstance.post('/feedback/categories', categoryData);
  },

  // Update feedback category (admin only)
  updateFeedbackCategory: async (categoryId, categoryData) => {
    return axiosInstance.put(`/feedback/categories/${categoryId}`, categoryData);
  },

  // Delete feedback category (admin only)
  deleteFeedbackCategory: async (categoryId) => {
    return axiosInstance.delete(`/feedback/categories/${categoryId}`);
  }
};

// Export individual functions for easier imports
export const {
  submitFeedback,
  getMyFeedback,
  getFeedback,
  updateFeedback,
  deleteFeedback,
  getAllFeedback,
  getFeedbackAnalytics,
  respondToFeedback,
  updateFeedbackStatus,
  getFeedbackCategories,
  createFeedbackCategory,
  updateFeedbackCategory,
  deleteFeedbackCategory
} = feedbackAPI; 