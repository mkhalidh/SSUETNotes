import axiosInstance from './axiosInstance';

// Subscriptions API functions
export const subscriptionsAPI = {
  // Get user's subscription
  getMySubscription: async () => {
    return axiosInstance.get('/subscriptions/me');
  },

  // Create subscription
  createSubscription: async (subscriptionData) => {
    return axiosInstance.post('/subscriptions', subscriptionData);
  },

  // Update subscription
  updateSubscription: async (subscriptionId, subscriptionData) => {
    return axiosInstance.put(`/subscriptions/${subscriptionId}`, subscriptionData);
  },

  // Cancel subscription
  cancelSubscription: async (subscriptionId) => {
    return axiosInstance.patch(`/subscriptions/${subscriptionId}/cancel`);
  },

  // Renew subscription
  renewSubscription: async (subscriptionId) => {
    return axiosInstance.patch(`/subscriptions/${subscriptionId}/renew`);
  },

  // Get subscription history
  getSubscriptionHistory: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return axiosInstance.get(`/subscriptions/history?${queryString}`);
  },

  // Get all subscriptions (admin only)
  getAllSubscriptions: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return axiosInstance.get(`/subscriptions?${queryString}`);
  },

  // Get subscription by ID (admin only)
  getSubscriptionById: async (subscriptionId) => {
    return axiosInstance.get(`/subscriptions/${subscriptionId}`);
  },

  // Delete subscription (admin only)
  deleteSubscription: async (subscriptionId) => {
    return axiosInstance.delete(`/subscriptions/${subscriptionId}`);
  },

  // Subscription Plans
  // Get all subscription plans
  getSubscriptionPlans: async () => {
    return axiosInstance.get('/subscription-plans');
  },

  // Get subscription plan by ID
  getSubscriptionPlan: async (planId) => {
    return axiosInstance.get(`/subscription-plans/${planId}`);
  },

  // Create subscription plan (admin only)
  createSubscriptionPlan: async (planData) => {
    return axiosInstance.post('/subscription-plans', planData);
  },

  // Update subscription plan (admin only)
  updateSubscriptionPlan: async (planId, planData) => {
    return axiosInstance.put(`/subscription-plans/${planId}`, planData);
  },

  // Delete subscription plan (admin only)
  deleteSubscriptionPlan: async (planId) => {
    return axiosInstance.delete(`/subscription-plans/${planId}`);
  },

  // Promos
  // Get all promos
  getPromos: async () => {
    return axiosInstance.get('/promos');
  },

  // Get promo by ID
  getPromo: async (promoId) => {
    return axiosInstance.get(`/promos/${promoId}`);
  },

  // Create promo (admin only)
  createPromo: async (promoData) => {
    return axiosInstance.post('/promos', promoData);
  },

  // Update promo (admin only)
  updatePromo: async (promoId, promoData) => {
    return axiosInstance.put(`/promos/${promoId}`, promoData);
  },

  // Delete promo (admin only)
  deletePromo: async (promoId) => {
    return axiosInstance.delete(`/promos/${promoId}`);
  },

  // Validate promo code
  validatePromoCode: async (promoCode) => {
    return axiosInstance.post('/promos/validate', { code: promoCode });
  }
};

// Export individual functions for easier imports
export const {
  getMySubscription,
  createSubscription,
  updateSubscription,
  cancelSubscription,
  renewSubscription,
  getSubscriptionHistory,
  getAllSubscriptions,
  getSubscriptionById,
  deleteSubscription,
  getSubscriptionPlans,
  getSubscriptionPlan,
  createSubscriptionPlan,
  updateSubscriptionPlan,
  deleteSubscriptionPlan,
  getPromos,
  getPromo,
  createPromo,
  updatePromo,
  deletePromo,
  validatePromoCode
} = subscriptionsAPI; 