import axiosInstance from './axiosInstance';

// Content Management API functions
export const contentAPI = {
  // Teacher Content
  // Get teacher content with filters
  getTeacherContent: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return axiosInstance.get(`/teacher-content/filter?${queryString}`);
  },

  // Get public teacher content
  getPublicTeacherContent: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return axiosInstance.get(`/teacher-content/public/filter?${queryString}`);
  },

  // Get teacher content by ID
  getTeacherContentById: async (contentId) => {
    return axiosInstance.get(`/teacher-content/${contentId}`);
  },

  // Create teacher content
  createTeacherContent: async (contentData) => {
    return axiosInstance.post('/teacher-content', contentData);
  },

  // Update teacher content
  updateTeacherContent: async (contentId, contentData) => {
    return axiosInstance.put(`/teacher-content/${contentId}`, contentData);
  },

  // Delete teacher content
  deleteTeacherContent: async (contentId) => {
    return axiosInstance.delete(`/teacher-content/${contentId}`);
  },

  // Upload teacher content
  uploadTeacherContent: async (formData) => {
    return axiosInstance.post('/teacher-content/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },

  // Content Management (Admin)
  // Get all content for management
  getAllContent: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return axiosInstance.get(`/content-management?${queryString}`);
  },

  // Get content by ID
  getContentById: async (contentId) => {
    return axiosInstance.get(`/content-management/${contentId}`);
  },

  // Create content (admin)
  createContent: async (contentData) => {
    return axiosInstance.post('/content-management', contentData);
  },

  // Update content (admin)
  updateContent: async (contentId, contentData) => {
    return axiosInstance.put(`/content-management/${contentId}`, contentData);
  },

  // Delete content (admin)
  deleteContent: async (contentId) => {
    return axiosInstance.delete(`/content-management/${contentId}`);
  },

  // Upload content (admin)
  uploadContent: async (formData) => {
    return axiosInstance.post('/content-management/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },

  // Bulk content operations (admin)
  bulkContentOperations: async (operations) => {
    return axiosInstance.post('/content-management/bulk', operations);
  },

  // Featured Notes
  // Get featured notes
  getFeaturedNotes: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return axiosInstance.get(`/featured-notes?${queryString}`);
  },

  // Get featured note by ID
  getFeaturedNote: async (noteId) => {
    return axiosInstance.get(`/featured-notes/${noteId}`);
  },

  // Create featured note (admin)
  createFeaturedNote: async (noteData) => {
    return axiosInstance.post('/featured-notes', noteData);
  },

  // Update featured note (admin)
  updateFeaturedNote: async (noteId, noteData) => {
    return axiosInstance.put(`/featured-notes/${noteId}`, noteData);
  },

  // Delete featured note (admin)
  deleteFeaturedNote: async (noteId) => {
    return axiosInstance.delete(`/featured-notes/${noteId}`);
  },

  // Toggle featured status (admin)
  toggleFeaturedStatus: async (noteId) => {
    return axiosInstance.patch(`/featured-notes/${noteId}/toggle`);
  }
};

// Export individual functions for easier imports
export const {
  getTeacherContent,
  getPublicTeacherContent,
  getTeacherContentById,
  createTeacherContent,
  updateTeacherContent,
  deleteTeacherContent,
  uploadTeacherContent,
  getAllContent,
  getContentById,
  createContent,
  updateContent,
  deleteContent,
  uploadContent,
  bulkContentOperations,
  getFeaturedNotes,
  getFeaturedNote,
  createFeaturedNote,
  updateFeaturedNote,
  deleteFeaturedNote,
  toggleFeaturedStatus
} = contentAPI; 