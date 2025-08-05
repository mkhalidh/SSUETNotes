import axiosInstance from './axiosInstance';

// Authentication API functions
export const authAPI = {
  // Login user
  loginUser: async (credentials) => {
    return axiosInstance.post('/auth/login', credentials, { withCredentials: true });
  },

  // Register user
  registerUser: async (userData) => {
    return axiosInstance.post('/auth/register', userData);
  },

  // Register admin
  registerAdmin: async (adminData) => {
    return axiosInstance.post('/auth/register-admin', adminData);
  },

  // Logout user
  logoutUser: async () => {
    return axiosInstance.get('/auth/logout');
  },

  // Get current user
  getCurrentUser: async () => {
    return axiosInstance.get('/auth/me');
  },

  // Forgot password
  forgotPassword: async (email) => {
    return axiosInstance.post('/auth/forgotpassword', { email });
  },

  // Reset password
  resetPassword: async (resetToken, newPassword) => {
    return axiosInstance.put(`/auth/resetpassword/${resetToken}`, { password: newPassword });
  },

  // Verify reset token
  verifyResetToken: async (resetToken) => {
    return axiosInstance.get(`/auth/resetpassword/${resetToken}`);
  },

  // Update user details
  updateUserDetails: async (userData) => {
    return axiosInstance.put('/auth/updatedetails', userData);
  },

  // Update password
  updatePassword: async (currentPassword, newPassword) => {
    return axiosInstance.put('/auth/updatepassword', {
      currentPassword,
      newPassword
    });
  },

  // Update user role (admin only)
  updateUserRole: async (userId, role) => {
    return axiosInstance.put(`/auth/users/${userId}/role`, { role });
  },

  // Verify user (admin only)
  verifyUser: async (userId) => {
    return axiosInstance.put(`/auth/users/${userId}/verify`);
  }
};

// Export individual functions for easier imports
export const {
  loginUser,
  registerUser,
  registerAdmin,
  logoutUser,
  getCurrentUser,
  forgotPassword,
  resetPassword,
  verifyResetToken,
  updateUserDetails,
  updatePassword,
  updateUserRole,
  verifyUser
} = authAPI; 