import axiosInstance from './axiosInstance';

// Contact API functions
export const contactAPI = {
  // Submit contact form
  submitContactForm: async (contactData) => {
    return axiosInstance.post('/contact', contactData);
  },

  // Get contact inquiries (admin only)
  getContactInquiries: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return axiosInstance.get(`/contact?${queryString}`);
  },

  // Get contact inquiry by ID (admin only)
  getContactInquiry: async (inquiryId) => {
    return axiosInstance.get(`/contact/${inquiryId}`);
  },

  // Update contact inquiry status (admin only)
  updateContactStatus: async (inquiryId, status) => {
    return axiosInstance.patch(`/contact/${inquiryId}/status`, { status });
  },

  // Respond to contact inquiry (admin only)
  respondToInquiry: async (inquiryId, responseData) => {
    return axiosInstance.post(`/contact/${inquiryId}/respond`, responseData);
  },

  // Delete contact inquiry (admin only)
  deleteContactInquiry: async (inquiryId) => {
    return axiosInstance.delete(`/contact/${inquiryId}`);
  },

  // Get contact analytics (admin only)
  getContactAnalytics: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return axiosInstance.get(`/contact/analytics?${queryString}`);
  }
};

// Export individual functions for easier imports
export const {
  submitContactForm,
  getContactInquiries,
  getContactInquiry,
  updateContactStatus,
  respondToInquiry,
  deleteContactInquiry,
  getContactAnalytics
} = contactAPI; 