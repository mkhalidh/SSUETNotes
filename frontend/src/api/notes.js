import axiosInstance from './axiosInstance';

// Notes API functions
export const notesAPI = {
  // Get all notes with filters
  getNotes: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return axiosInstance.get(`/notes?${queryString}`);
  },

  // Get single note by ID
  getNote: async (noteId) => {
    return axiosInstance.get(`/notes/${noteId}`);
  },

  // Create new note
  createNote: async (noteData) => {
    return axiosInstance.post('/notes', noteData);
  },

  // Update note
  updateNote: async (noteId, noteData) => {
    return axiosInstance.put(`/notes/${noteId}`, noteData);
  },

  // Delete note
  deleteNote: async (noteId) => {
    return axiosInstance.delete(`/notes/${noteId}`);
  },

  // Add review to note
  addReview: async (noteId, reviewData) => {
    return axiosInstance.post(`/notes/${noteId}/reviews`, reviewData);
  },

  // Toggle save note
  toggleSaveNote: async (noteId) => {
    return axiosInstance.put(`/notes/${noteId}/save`);
  },

  // Download note
  downloadNote: async (noteId) => {
    return axiosInstance.get(`/notes/${noteId}/download`, {
      responseType: 'blob'
    });
  }
};

// Export individual functions for easier imports
export const {
  getNotes,
  getNote,
  createNote,
  updateNote,
  deleteNote,
  addReview,
  toggleSaveNote,
  downloadNote
} = notesAPI; 