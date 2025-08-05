import axiosInstance from './axiosInstance';

// Upload API functions
export const uploadAPI = {
  // Upload document
  uploadDocument: async (formData) => {
    return axiosInstance.post('/uploads/document', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },

  // Upload image
  uploadImage: async (formData) => {
    return axiosInstance.post('/uploads/image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },

  // Upload video
  uploadVideo: async (formData) => {
    return axiosInstance.post('/uploads/video', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },

  // Upload profile image
  uploadProfileImage: async (formData) => {
    return axiosInstance.post('/uploads/profile', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },

  // Upload receipt
  uploadReceipt: async (formData) => {
    return axiosInstance.post('/uploads/receipt', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },

  // Upload notification image
  uploadNotificationImage: async (formData) => {
    return axiosInstance.post('/uploads/notification', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },

  // Delete uploaded file
  deleteUploadedFile: async (fileId) => {
    return axiosInstance.delete(`/uploads/${fileId}`);
  },

  // Get upload status
  getUploadStatus: async (uploadId) => {
    return axiosInstance.get(`/uploads/status/${uploadId}`);
  },

  // Get upload history
  getUploadHistory: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return axiosInstance.get(`/uploads/history?${queryString}`);
  },

  // Admin functions
  // Get all uploads (admin only)
  getAllUploads: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return axiosInstance.get(`/uploads?${queryString}`);
  },

  // Get upload by ID (admin only)
  getUploadById: async (uploadId) => {
    return axiosInstance.get(`/uploads/${uploadId}`);
  },

  // Update upload (admin only)
  updateUpload: async (uploadId, uploadData) => {
    return axiosInstance.put(`/uploads/${uploadId}`, uploadData);
  },

  // Delete upload (admin only)
  deleteUpload: async (uploadId) => {
    return axiosInstance.delete(`/uploads/${uploadId}`);
  },

  // Bulk delete uploads (admin only)
  bulkDeleteUploads: async (uploadIds) => {
    return axiosInstance.post('/uploads/bulk-delete', { uploadIds });
  }
};

// Export individual functions for easier imports
export const {
  uploadDocument,
  uploadImage,
  uploadVideo,
  uploadProfileImage,
  uploadReceipt,
  uploadNotificationImage,
  deleteUploadedFile,
  getUploadStatus,
  getUploadHistory,
  getAllUploads,
  getUploadById,
  updateUpload,
  deleteUpload,
  bulkDeleteUploads
} = uploadAPI; 