import axiosInstance from './axiosInstance';

// Videos API functions
export const videosAPI = {
  // Get all videos with filters
  getVideos: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return axiosInstance.get(`/videos?${queryString}`);
  },

  // Get single video by ID
  getVideo: async (videoId) => {
    return axiosInstance.get(`/videos/${videoId}`);
  },

  // Create new video
  createVideo: async (videoData) => {
    return axiosInstance.post('/videos', videoData);
  },

  // Update video
  updateVideo: async (videoId, videoData) => {
    return axiosInstance.put(`/videos/${videoId}`, videoData);
  },

  // Delete video
  deleteVideo: async (videoId) => {
    return axiosInstance.delete(`/videos/${videoId}`);
  },

  // Toggle save video
  toggleSaveVideo: async (videoId) => {
    return axiosInstance.put(`/videos/${videoId}/save`);
  },

  // Get video stream URL
  getVideoStream: async (videoId) => {
    return axiosInstance.get(`/videos/${videoId}/stream`);
  }
};

// Export individual functions for easier imports
export const {
  getVideos,
  getVideo,
  createVideo,
  updateVideo,
  deleteVideo,
  toggleSaveVideo,
  getVideoStream
} = videosAPI; 