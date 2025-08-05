import axiosInstance from './axiosInstance';

// Payments API functions
export const paymentsAPI = {
  // Create payment
  createPayment: async (paymentData) => {
    return axiosInstance.post('/payments', paymentData);
  },

  // Get payment by ID
  getPayment: async (paymentId) => {
    return axiosInstance.get(`/payments/${paymentId}`);
  },

  // Update payment
  updatePayment: async (paymentId, paymentData) => {
    return axiosInstance.put(`/payments/${paymentId}`, paymentData);
  },

  // Delete payment
  deletePayment: async (paymentId) => {
    return axiosInstance.delete(`/payments/${paymentId}`);
  },

  // Get all payments (admin only)
  getAllPayments: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return axiosInstance.get(`/payments?${queryString}`);
  },

  // Payment Requests
  // Create payment request
  createPaymentRequest: async (requestData) => {
    return axiosInstance.post('/payment-requests', requestData);
  },

  // Get user's payment requests
  getMyPaymentRequests: async () => {
    return axiosInstance.get('/payment-requests/my-requests');
  },

  // Get all payment requests (admin only)
  getAllPaymentRequests: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return axiosInstance.get(`/payment-requests?${queryString}`);
  },

  // Get payment request by ID
  getPaymentRequest: async (requestId) => {
    return axiosInstance.get(`/payment-requests/${requestId}`);
  },

  // Update payment request
  updatePaymentRequest: async (requestId, requestData) => {
    return axiosInstance.put(`/payment-requests/${requestId}`, requestData);
  },

  // Delete payment request
  deletePaymentRequest: async (requestId) => {
    return axiosInstance.delete(`/payment-requests/${requestId}`);
  },

  // Approve payment request (admin only)
  approvePaymentRequest: async (requestId, notes = '') => {
    return axiosInstance.patch(`/payment-requests/${requestId}/approve`, {
      adminNotes: notes
    });
  },

  // Reject payment request (admin only)
  rejectPaymentRequest: async (requestId, notes = '') => {
    return axiosInstance.patch(`/payment-requests/${requestId}/reject`, {
      adminNotes: notes
    });
  },

  // Get payment request stats (admin only)
  getPaymentRequestStats: async () => {
    return axiosInstance.get('/payment-requests/stats');
  }
};

// Export individual functions for easier imports
export const {
  createPayment,
  getPayment,
  updatePayment,
  deletePayment,
  getAllPayments,
  createPaymentRequest,
  getMyPaymentRequests,
  getAllPaymentRequests,
  getPaymentRequest,
  updatePaymentRequest,
  deletePaymentRequest,
  approvePaymentRequest,
  rejectPaymentRequest,
  getPaymentRequestStats
} = paymentsAPI; 