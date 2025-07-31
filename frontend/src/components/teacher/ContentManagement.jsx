import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { EyeIcon, ArrowDownTrayIcon, TrashIcon, PencilIcon } from '@heroicons/react/24/outline';
import { Helmet } from 'react-helmet';

const ContentManagement = ({ token }) => {
  const [content, setContent] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [contentType, setContentType] = useState('all');
  const [contentStatus, setContentStatus] = useState('all');

  useEffect(() => {
    loadContent();
  }, [searchQuery, contentType, contentStatus]);

  const loadContent = async () => {
    setLoading(true);
    setError(null);
    
    try {
      let url = '/api/teacher-content/teacher';
      const queryParams = new URLSearchParams();

      if (searchQuery) {
        queryParams.append('search', searchQuery);
      }

      if (contentType !== 'all') {
        queryParams.append('fileType', contentType === 'notes' ? 'note' : contentType === 'videos' ? 'video' : contentType);
      }

      if (contentStatus !== 'all') {
        queryParams.append('status', contentStatus);
      }

      queryParams.append('sort', '-createdAt');

      if (queryParams.toString()) {
        url += `?${queryParams.toString()}`;
      }

      const response = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setContent(response.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load content');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (contentId) => {
    if (!confirm('Are you sure you want to delete this content?')) {
      return;
    }

    try {
      await axios.delete(`/api/teacher-content/${contentId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // Reload content after deletion
      loadContent();
    } catch (err) {
      alert(`Error deleting content: ${err.response?.data?.message || 'Unknown error'}`);
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'approved':
        return 'bg-success';
      case 'rejected':
        return 'bg-danger';
      case 'pending':
        return 'bg-warning';
      default:
        return 'bg-secondary';
    }
  };

  return (
    <div className="space-y-6">
      <Helmet>
        <title>Content Management | Teacher Dashboard | SSUET Notes Platform</title>
        <meta name="description" content="Manage, upload, and track your notes and videos as a teacher on the SSUET Notes Platform. View status, downloads, and more in your teacher dashboard." />
        <meta name="keywords" content="teacher, content management, SSUET, notes, videos, upload, dashboard, educational platform, manage notes, manage videos" />
        <meta property="og:title" content="Content Management | Teacher Dashboard | SSUET Notes Platform" />
        <meta property="og:description" content="Manage, upload, and track your notes and videos as a teacher on the SSUET Notes Platform. View status, downloads, and more in your teacher dashboard." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://ssuetnotes.com/teacher/content-management" />
        <meta property="og:site_name" content="SSUET Notes Platform" />
        <meta property="og:image" content="https://ssuetnotes.com/og-image-teacher-content.png" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Content Management | Teacher Dashboard | SSUET Notes Platform" />
        <meta name="twitter:description" content="Manage, upload, and track your notes and videos as a teacher on the SSUET Notes Platform. View status, downloads, and more in your teacher dashboard." />
        <meta name="twitter:image" content="https://ssuetnotes.com/og-image-teacher-content.png" />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href="https://ssuetnotes.com/teacher/content-management" />
      </Helmet>
      {/* Filters */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <input
              type="text"
              placeholder="Search content..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div>
            <select
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              value={contentType}
              onChange={(e) => setContentType(e.target.value)}
            >
              <option value="all">All Types</option>
              <option value="notes">Notes</option>
              <option value="videos">Videos</option>
              <option value="pdf">PDF</option>
              <option value="document">Document</option>
            </select>
          </div>
          <div>
            <select
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              value={contentStatus}
              onChange={(e) => setContentStatus(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="approved">Approved</option>
              <option value="pending">Pending</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>
      </div>

      {/* Content Table */}
      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Views (Videos)</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Downloads</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-4 text-center text-gray-500">Loading content...</td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={7} className="px-6 py-4 text-center text-red-500">{error}</td>
                </tr>
              ) : content.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-4 text-center text-gray-500">No content found</td>
                </tr>
              ) : (
                content.map((item) => (
                  <tr key={item._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{item.title}</div>
                      <div className="text-sm text-gray-500">{item.subject}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.fileType}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusBadgeClass(item.status)} text-white`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {item.fileType === 'video' ? (item.viewCount || 0) : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.downloadCount || 0}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <a
                          href={item.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-900"
                          title="View"
                        >
                          <EyeIcon className="w-4 h-4" />
                        </a>
                        <button
                          onClick={() => handleDelete(item._id)}
                          className="text-red-600 hover:text-red-900"
                          title="Delete"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ContentManagement; 