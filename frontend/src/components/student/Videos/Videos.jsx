import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Helmet } from 'react-helmet';
import { ArrowDownTrayIcon, StarIcon, PlayCircleIcon, BookOpenIcon } from '@heroicons/react/24/outline';
import { useNavigate } from 'react-router-dom';
import Hashids from 'hashids';

import Loader from '../Loader';
import TrialExpiredModal from '../subscriptions/TrialExpiredModal';

const semesters = [
  '', '1', '2', '3', '4', '5', '6', '7', '8'
];

const PAGE_SIZE = 9;

const hashids = new Hashids('ssuet2023+', 50); // Use the same salt as in VideoDetails

const Videos = ({ token }) => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [semester, setSemester] = useState('');
  const [technology, setTechnology] = useState('');
  const [subject, setSubject] = useState('');
  const [savingId, setSavingId] = useState(null);
  const [watchingId, setWatchingId] = useState(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [total, setTotal] = useState(0);
  const [loadingPage, setLoadingPage] = useState(false);
  const [videoModal, setVideoModal] = useState({ open: false, url: '', title: '' });
  const [showTrialExpiredModal, setShowTrialExpiredModal] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchVideos(page);
    // eslint-disable-next-line
  }, [search, semester, technology, subject, page]);

  const fetchVideos = async (pageToFetch = 1, reset = false) => {
    if (reset) setLoading(true);
    else setLoadingPage(true);
    setError(null);
    
    try {
      const params = new URLSearchParams();
      params.append('fileType', 'video');
      params.append('sort', '-createdAt');
      params.append('page', pageToFetch);
      params.append('limit', PAGE_SIZE);
      if (search) params.append('search', search);
      if (semester) params.append('semester', semester);
      if (technology) params.append('technology', technology);
      if (subject) params.append('subject', subject);
      
      const res = await axios.get(`/api/teacher-content/public/filter?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const newVideos = res.data.data || [];
      setTotal(res.data.total || 0);
      setVideos(newVideos);
      setHasMore(newVideos.length === PAGE_SIZE);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load videos');
    } finally {
      setLoading(false);
      setLoadingPage(false);
    }
  };

  const handleApplyFilters = (e) => {
    e.preventDefault();
    // No need to call fetchVideos, useEffect will handle it
  };

  const handleClearFilters = () => {
    setSearch('');
    setSemester('');
    setTechnology('');
    setSubject('');
    // No need to call fetchVideos, useEffect will handle it
  };

  const handleSaveVideo = async (videoId) => {
    if (!token) return alert('Please log in to save videos.');
    setSavingId(videoId);
    try {
      await axios.post(`/api/users/save/video/${videoId}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('Video saved successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save video.');
    } finally {
      setSavingId(null);
    }
  };

  const handleVideoClick = async (videoId) => {
    try {
      // Try to access the video to check if trial has expired
      await axios.get(`/api/teacher-content/public/${videoId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // If successful, navigate to video
      navigate(`/student/video/${hashids.encodeHex(videoId)}`);
    } catch (err) {
      if (err.response?.status === 403 && err.response?.data?.requiresPayment) {
        // Trial expired, show modal
        setShowTrialExpiredModal(true);
      } else {
        // Other error, show error message
        setError(err.response?.data?.message || 'Failed to access video');
      }
    }
  };

  // Pagination logic
  const totalPages = Math.ceil(total / PAGE_SIZE) || 1;
  const handlePageChange = (newPage) => {
    if (newPage === page) return;
    setPage(newPage); // This will trigger useEffect and fetchVideos
  };

  return (
    <div className="w-full relative">
      <Helmet>
        <title>Videos | Student Dashboard | SSUET Notes Platform</title>
        <meta name="description" content="Browse, search, and filter university video lectures. Watch and save study materials on the SSUET Notes Platform. Find semester-wise, technology-specific, and subject-based videos for SSUET students." />
        <meta name="keywords" content="videos, university videos, study materials, SSUET, Pakistan, watch videos, save videos, semester videos, technology videos, student dashboard, educational platform" />
        <meta property="og:title" content="Videos | Student Dashboard | SSUET Notes Platform" />
        <meta property="og:description" content="Browse, search, and filter university video lectures. Watch and save study materials on the SSUET Notes Platform. Find semester-wise, technology-specific, and subject-based videos for SSUET students." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://ssuetnotes.com/student/videos" />
        <meta property="og:site_name" content="SSUET Notes Platform" />
        <meta property="og:image" content="https://ssuetnotes.com/og-image-videos.png" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Videos | Student Dashboard | SSUET Notes Platform" />
        <meta name="twitter:description" content="Browse, search, and filter university video lectures. Watch and save study materials on the SSUET Notes Platform." />
        <meta name="twitter:image" content="https://ssuetnotes.com/og-image-videos.png" />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href="https://ssuetnotes.com/student/videos" />
      </Helmet>
      
      {/* Trial Expired Modal */}
      <TrialExpiredModal 
        isOpen={showTrialExpiredModal} 
        onClose={() => setShowTrialExpiredModal(false)} 
      />
      
      {/* Fullscreen Loader Overlay */}
      {loading && (
        <Loader fullScreen text="Loading..." />
      )}
      <h2 className="text-3xl font-bold text-gray-800 mb-6 flex items-center gap-2">
        <PlayCircleIcon className="w-8 h-8 text-blue-500" />
        Videos
      </h2>
      {/* Filters */}
      <form className="bg-white rounded-2xl shadow-lg p-6 mb-8" onSubmit={handleApplyFilters}>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <input
            type="text"
            placeholder="Search videos..."
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <select
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white appearance-none shadow-sm transition-all duration-150"
            value={semester}
            onChange={e => setSemester(e.target.value)}
            style={{ minHeight: '44px', fontSize: '1rem' }}
          >
            <option value="" className="font-semibold text-gray-700 bg-gray-50">All Semesters</option>
            <option disabled>──────────</option>
            {semesters.slice(1).map(s => (
              <option key={s} value={s}>{`Semester ${s}`}</option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Technology (e.g. Software Engineering, Computer Science)"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            value={technology}
            onChange={e => setTechnology(e.target.value)}
          />
          <input
            type="text"
            placeholder="Subject (e.g. Programming Fundamental, Object Oriented )"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            value={subject}
            onChange={e => setSubject(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-3 justify-end mt-4">
          <button
            type="submit"
            className="px-6 py-2 bg-blue-500 text-white rounded-lg font-semibold shadow hover:bg-blue-600 transition-colors"
          >
            Apply Filters
          </button>
          <button
            type="button"
            className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg font-semibold shadow hover:bg-gray-200 transition-colors"
            onClick={handleClearFilters}
          >
            Clear Filters
          </button>
        </div>
      </form>
      {/* Videos Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 min-h-[200px]">
        {loadingPage ? (
          <Loader fullScreen text="Loading..." color="#3b82f6" />
        ) : error ? (
          <div className="col-span-full text-center text-red-500 py-10">{error}</div>
        ) : videos.length === 0 ? (
          <div className="col-span-full text-center text-gray-500 py-10">No videos available.</div>
        ) : (
          videos.map(video => (
            <div
              key={video._id}
              className="bg-white rounded-2xl shadow-lg p-6 flex flex-col h-full border border-blue-100 hover:shadow-xl transition-shadow cursor-pointer"
              onClick={() => handleVideoClick(video._id)}
            >
              <div className="flex items-center gap-2 mb-2">
                <StarIcon className="w-5 h-5 text-yellow-400" />
                <span className="font-semibold text-lg text-gray-800">{video.title}</span>
              </div>
              <div className="text-gray-600 mb-2">{video.description || 'No description available.'}</div>
              <div className="text-sm text-gray-500 mb-1">Technology: <span className="font-medium text-gray-700">{video.technology || 'N/A'}</span></div>
              <div className="text-sm text-gray-500 mb-1">Subject: <span className="font-medium text-gray-700">{video.subject || 'N/A'}</span></div>
              <div className="text-sm text-gray-500 mb-1">Semester: <span className="font-medium text-gray-700">{video.semester || 'N/A'}</span></div>
              <div className="text-xs text-gray-400 mb-2">Uploaded: {video.createdAt ? new Date(video.createdAt).toLocaleDateString() : ''}</div>
              <div className="flex gap-2 mt-auto">
                <button
                  className={`flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg font-semibold shadow hover:bg-blue-600 transition-colors flex items-center justify-center gap-2 ${savingId === video._id ? 'opacity-60 cursor-not-allowed' : ''}`}
                  onClick={e => { e.stopPropagation(); handleSaveVideo(video._id); }}
                  disabled={savingId === video._id}
                  title="Save Video"
                >
                  <BookOpenIcon className="w-5 h-5" />
                  {savingId === video._id ? 'Saving...' : 'Save'}
                </button>
                <button
                  className="flex-1 px-4 py-2 bg-yellow-400 text-white rounded-lg font-semibold shadow hover:bg-yellow-500 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  onClick={e => { e.stopPropagation(); handleVideoClick(video._id); }}
                  title="Watch Video"
                >
                  <PlayCircleIcon className="w-5 h-5" />
                  Watch
                </button>
              </div>
            </div>
          ))
        )}
      </div>
      {/* Pagination Controls */}
      {totalPages > 1 && !loading && (
        <div className="flex justify-center items-center gap-2 mt-10 flex-wrap">
          <button
            className="px-2 py-1 rounded-lg font-semibold border transition-colors duration-150 disabled:opacity-50 bg-white hover:bg-blue-50"
            onClick={() => handlePageChange(Math.max(1, page - 1))}
            disabled={page === 1 || loadingPage}
          >
            Prev
          </button>
          <span>Page {page} of {totalPages}</span>
          <button
            className="px-2 py-1 rounded-lg font-semibold border transition-colors duration-150 disabled:opacity-50 bg-white hover:bg-blue-50"
            onClick={() => handlePageChange(Math.min(totalPages, page + 1))}
            disabled={page === totalPages || loadingPage}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default Videos; 