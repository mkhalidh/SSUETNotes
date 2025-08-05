import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { CloudArrowUpIcon, CheckCircleIcon, ExclamationCircleIcon } from '@heroicons/react/24/outline';
import { Helmet } from 'react-helmet';

const UploadContent = ({ token }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    subject: '',
    semester: '',
    technology: '',
    university: '',
    fileUrl: '',
    fileType: '',
    originalFileName: ''
  });
  const [universities, setUniversities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadUniversities();
  }, []);

  const loadUniversities = async () => {
    try {
      const response = await axios.get('/api/universities', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUniversities(response.data.data || []);
    } catch (err) {
      console.error('Error loading universities:', err);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    // Validate required fields
    const requiredFields = ['title', 'description', 'subject', 'semester', 'fileUrl', 'fileType', 'university'];
    const missingFields = requiredFields.filter(field => !formData[field]);

    if (missingFields.length > 0) {
      setError(`Please fill in all required fields: ${missingFields.join(', ')}`);
      setLoading(false);
      return;
    }

    try {
      const response = await axios.post('/api/teacher-content/teacher/upload', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        setSuccess(true);
        setFormData({
          title: '',
          description: '',
          subject: '',
          semester: '',
          technology: '',
          university: '',
          fileUrl: '',
          fileType: '',
          originalFileName: ''
        });
        
        // Reset success message after 3 seconds
        setTimeout(() => setSuccess(false), 3000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload content');
    } finally {
      setLoading(false);
    }
  };

  const getFileTypeLabel = (fileType) => {
    switch (fileType) {
      case 'video':
        return 'Video URL (YouTube/Drive)';
      case 'note':
        return 'Note URL (PDF/Drive)';
      case 'pdf':
        return 'PDF URL (Google Drive)';
      case 'document':
        return 'Document URL (Google Drive)';
      default:
        return 'Content URL';
    }
  };

  const getFileTypePlaceholder = (fileType) => {
    switch (fileType) {
      case 'video':
        return 'Enter video URL from YouTube or Google Drive';
      case 'note':
        return 'Enter note URL from Google Drive';
      case 'pdf':
        return 'Enter PDF URL from Google Drive';
      case 'document':
        return 'Enter document URL from Google Drive';
      default:
        return 'Enter Google Drive or other content URL';
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <Helmet>
        <title>Upload Content | Teacher Dashboard | SSUET Notes Platform</title>
        <meta name="description" content="Upload new notes and videos as a teacher on the SSUET Notes Platform. Share your educational content with students and help them succeed." />
        <meta name="keywords" content="teacher, upload content, SSUET, notes, videos, educational platform, share notes, share videos, dashboard" />
        <meta property="og:title" content="Upload Content | Teacher Dashboard | SSUET Notes Platform" />
        <meta property="og:description" content="Upload new notes and videos as a teacher on the SSUET Notes Platform. Share your educational content with students and help them succeed." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://ssuetnotes.com/teacher/upload-content" />
        <meta property="og:site_name" content="SSUET Notes Platform" />
        <meta property="og:image" content="https://ssuetnotes.com/og-image-teacher-upload.png" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Upload Content | Teacher Dashboard | SSUET Notes Platform" />
        <meta name="twitter:description" content="Upload new notes and videos as a teacher on the SSUET Notes Platform. Share your educational content with students and help them succeed." />
        <meta name="twitter:image" content="https://ssuetnotes.com/og-image-teacher-upload.png" />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href="https://ssuetnotes.com/teacher/upload-content" />
      </Helmet>
      <h3 className="text-xl font-semibold mb-6">Upload New Content</h3>

      {/* Success Message */}
      {success && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center">
          <CheckCircleIcon className="w-5 h-5 text-green-500 mr-2" />
          <span className="text-green-700">Content uploaded successfully! Your content is now published and available on the website.</span>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center">
          <ExclamationCircleIcon className="w-5 h-5 text-red-500 mr-2" />
          <span className="text-red-700">{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
              Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="Enter content title"
              maxLength={100}
              required
            />
          </div>

          <div>
            <label htmlFor="fileType" className="block text-sm font-medium text-gray-700 mb-2">
              Content Type <span className="text-red-500">*</span>
            </label>
            <select
              id="fileType"
              name="fileType"
              value={formData.fileType}
              onChange={handleInputChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              required
            >
              <option value="">Select content type</option>
              <option value="video">Video</option>
              <option value="note">Note</option>
              {/* <option value="pdf">PDF</option>
              <option value="document">Document</option> */}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
            Description <span className="text-red-500">*</span>
          </label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            rows={3}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            placeholder="Enter content description"
            required
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="technology" className="block text-sm font-medium text-gray-700 mb-2">
              Technology <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="technology"
              name="technology"
              value={formData.technology}
              onChange={handleInputChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="Enter Technology"
              required
            />
          </div>

          <div>
            <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-2">
              Subject
            </label>
            <input
              type="text"
              id="subject"
              name="subject"
              value={formData.subject}
              onChange={handleInputChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="Enter Subject name"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="semester" className="block text-sm font-medium text-gray-700 mb-2">
              Semester <span className="text-red-500">*</span>
            </label>
            <select
              id="semester"
              name="semester"
              value={formData.semester}
              onChange={handleInputChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              required
            >
              <option value="">Select semester</option>
              <option value="1">1st Semester</option>
              <option value="2">2nd Semester</option>
              <option value="3">3rd Semester</option>
              <option value="4">4th Semester</option>
              <option value="5">5th Semester</option>
              <option value="6">6th Semester</option>
              <option value="7">7th Semester</option>
              <option value="8">8th Semester</option>
            </select>
          </div>

          <div>
            <label htmlFor="university" className="block text-sm font-medium text-gray-700 mb-2">
              University <span className="text-red-500">*</span>
            </label>
            <select
              id="university"
              name="university"
              value={formData.university}
              onChange={handleInputChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              required
            >
              <option value="">Select university</option>
              {universities.map(university => (
                <option key={university._id} value={university._id}>
                  {university.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="fileUrl" className="block text-sm font-medium text-gray-700 mb-2">
            {getFileTypeLabel(formData.fileType)} <span className="text-red-500">*</span>
          </label>
          <input
            type="url"
            id="fileUrl"
            name="fileUrl"
            value={formData.fileUrl}
            onChange={handleInputChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            placeholder={getFileTypePlaceholder(formData.fileType)}
            required
          />
          <p className="text-sm text-gray-500 mt-1">Please provide a publicly accessible link to your content</p>
        </div>

        <div>
          <label htmlFor="originalFileName" className="block text-sm font-medium text-gray-700 mb-2">
            Original File Name
          </label>
          <input
            type="text"
            id="originalFileName"
            name="originalFileName"
            value={formData.originalFileName}
            onChange={handleInputChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            placeholder="Enter original file name"
          />
        </div>

        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center">
            <CheckCircleIcon className="w-5 h-5 text-green-500 mr-2" />
            <span className="text-green-700">Your content will be automatically approved and immediately published to the website.</span>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-green-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-green-700 focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
        >
          {loading ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Uploading...
            </>
          ) : (
            <>
              <CloudArrowUpIcon className="w-5 h-5 mr-2" />
              Upload Content
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default UploadContent; 