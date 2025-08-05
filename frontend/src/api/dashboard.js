import axiosInstance from './axiosInstance';

// Dashboard API functions
export const dashboardAPI = {
  // Get dashboard overview (admin)
  getDashboardOverview: async () => {
    return axiosInstance.get('/dashboard/overview');
  },

  // Get dashboard stats
  getDashboardStats: async () => {
    return axiosInstance.get('/dashboard/stats');
  },

  // Get recent users (admin)
  getRecentUsers: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return axiosInstance.get(`/dashboard/recent-users?${queryString}`);
  },

  // Get recent content (admin)
  getRecentContent: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return axiosInstance.get(`/dashboard/recent-content?${queryString}`);
  },

  // Get user activity summary
  getUserActivitySummary: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return axiosInstance.get(`/dashboard/user-activity?${queryString}`);
  },

  // Get content analytics
  getContentAnalytics: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return axiosInstance.get(`/dashboard/content-analytics?${queryString}`);
  },

  // Get revenue analytics (admin)
  getRevenueAnalytics: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return axiosInstance.get(`/dashboard/revenue-analytics?${queryString}`);
  },

  // Get subscription analytics (admin)
  getSubscriptionAnalytics: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return axiosInstance.get(`/dashboard/subscription-analytics?${queryString}`);
  },

  // Get teacher dashboard data
  getTeacherDashboard: async () => {
    return axiosInstance.get('/dashboard/teacher');
  },

  // Get student dashboard data
  getStudentDashboard: async () => {
    return axiosInstance.get('/dashboard/student');
  }
};

// Export individual functions for easier imports
export const {
  getDashboardOverview,
  getDashboardStats,
  getRecentUsers,
  getRecentContent,
  getUserActivitySummary,
  getContentAnalytics,
  getRevenueAnalytics,
  getSubscriptionAnalytics,
  getTeacherDashboard,
  getStudentDashboard
} = dashboardAPI; 