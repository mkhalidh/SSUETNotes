import axiosInstance from './axiosInstance';

// Universities API functions
export const universitiesAPI = {
  // Get all universities
  getUniversities: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return axiosInstance.get(`/universities?${queryString}`);
  },

  // Get university by ID
  getUniversity: async (universityId) => {
    return axiosInstance.get(`/universities/${universityId}`);
  },

  // Create university (admin only)
  createUniversity: async (universityData) => {
    return axiosInstance.post('/universities', universityData);
  },

  // Update university (admin only)
  updateUniversity: async (universityId, universityData) => {
    return axiosInstance.put(`/universities/${universityId}`, universityData);
  },

  // Delete university (admin only)
  deleteUniversity: async (universityId) => {
    return axiosInstance.delete(`/universities/${universityId}`);
  },

  // Search universities
  searchUniversities: async (searchTerm) => {
    return axiosInstance.get(`/universities/search?q=${encodeURIComponent(searchTerm)}`);
  },

  // Get universities by region
  getUniversitiesByRegion: async (region) => {
    return axiosInstance.get(`/universities/region/${region}`);
  },

  // Get universities by type
  getUniversitiesByType: async (type) => {
    return axiosInstance.get(`/universities/type/${type}`);
  },

  // Bulk operations (admin only)
  bulkCreateUniversities: async (universitiesData) => {
    return axiosInstance.post('/universities/bulk', universitiesData);
  },

  bulkUpdateUniversities: async (universitiesData) => {
    return axiosInstance.put('/universities/bulk', universitiesData);
  },

  bulkDeleteUniversities: async (universityIds) => {
    return axiosInstance.delete('/universities/bulk', { data: { universityIds } });
  }
};

// Export individual functions for easier imports
export const {
  getUniversities,
  getUniversity,
  createUniversity,
  updateUniversity,
  deleteUniversity,
  searchUniversities,
  getUniversitiesByRegion,
  getUniversitiesByType,
  bulkCreateUniversities,
  bulkUpdateUniversities,
  bulkDeleteUniversities
} = universitiesAPI; 