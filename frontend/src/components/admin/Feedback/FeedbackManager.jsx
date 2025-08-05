import React, { useEffect, useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useSelector } from 'react-redux';
import FeedbackDetailModal from './FeedbackDetailModal';

const statusLabels = {
  Pending: 'Pending',
  Seen: 'Seen',
  Replied: 'Replied',
  Published: 'Published',
};

const statusColors = {
  Pending: 'bg-yellow-100 text-yellow-800',
  Seen: 'bg-blue-100 text-blue-800',
  Replied: 'bg-green-100 text-green-800',
  Published: 'bg-purple-100 text-purple-800',
};

export default function FeedbackManager() {
  const { token } = useSelector((state) => state.auth) || {};
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    fetchFeedbacks();
    // eslint-disable-next-line
  }, [statusFilter, search]);

  // Listen for openFeedbackModal event from modal
  useEffect(() => {
    const handler = (e) => {
      setSelected(e.detail);
    };
    window.addEventListener('openFeedbackModal', handler);
    return () => window.removeEventListener('openFeedbackModal', handler);
  }, []);

  const fetchFeedbacks = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (statusFilter !== 'all') params.status = statusFilter;
      if (search) params.subject = search;
      const res = await axios.get('/api/feedback', {
        headers: { Authorization: `Bearer ${token}` },
        params,
      });
      setFeedbacks(res.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load feedbacks');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f5f6fa] font-sans py-8">
      <div className="bg-white rounded-2xl shadow p-4 sm:p-6 md:p-8 max-w-5xl mx-auto w-full">
        <h2 className="text-2xl font-bold mb-4 font-sans text-[#6c63ff]">Student Feedbacks</h2>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 mb-4">
          <div className="flex gap-2 flex-wrap">
            <button
              className={`px-3 py-1 rounded-lg font-semibold border transition-colors duration-150 ${statusFilter === 'all' ? 'bg-[#6c63ff] text-white' : 'bg-white text-[#6c63ff] hover:bg-[#ecebfc]'}`}
              onClick={() => setStatusFilter('all')}
            >
              All
            </button>
            {Object.keys(statusLabels).map(status => (
              <button
                key={status}
                className={`px-3 py-1 rounded-lg font-semibold border transition-colors duration-150 ${statusFilter === status ? 'bg-[#6c63ff] text-white' : 'bg-white text-[#6c63ff] hover:bg-[#ecebfc]'}`}
                onClick={() => setStatusFilter(status)}
              >
                {statusLabels[status]}
              </button>
            ))}
          </div>
          <input
            type="text"
            placeholder="Search by subject or student..."
            className="border rounded-lg px-3 py-2 w-full md:w-64 font-sans text-base"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        {loading ? (
          <div className="text-center text-gray-500 font-sans">Loading...</div>
        ) : error ? (
          <div className="text-center text-red-500 font-sans">{error}</div>
        ) : feedbacks.length === 0 ? (
          <div className="text-center text-gray-500 font-sans">No feedbacks found.</div>
        ) : (
          <div className="overflow-x-auto w-full">
            <table className="min-w-full table-auto font-sans">
              <thead>
                <tr className="bg-gray-100 rounded-2xl">
                  <th className="px-4 py-2 text-center font-bold">Feedback ID</th>
                  <th className="px-4 py-2 text-center font-bold">Topic</th>
                  <th className="px-4 py-2 text-center font-bold">Subject</th>
                  <th className="px-4 py-2 text-center font-bold">Student</th>
                  <th className="px-4 py-2 text-center font-bold">Status</th>
                  <th className="px-4 py-2 text-center font-bold">Date</th>
                  <th className="px-4 py-2 text-center font-bold">Action</th>
                </tr>
              </thead>
              <tbody>
                {feedbacks.map(fb => (
                  <tr key={fb.feedbackId} className="border-b hover:bg-[#ecebfc] cursor-pointer" onClick={() => setSelected(fb)}>
                    <td className="px-4 py-2 text-blue-700 font-semibold text-center">{fb.feedbackId}</td>
                    <td className="px-4 py-2 text-center">{fb.topic}</td>
                    <td className="px-4 py-2 text-center">{fb.subject}</td>
                    <td className="px-4 py-2 text-center">{fb.student?.name || 'N/A'}</td>
                    <td className="px-4 py-2 text-center">
                      <span className={`px-2 py-1 rounded-lg text-xs font-bold ${statusColors[fb.status] || 'bg-gray-100 text-gray-800'}`}>{fb.status}</span>
                    </td>
                    <td className="px-4 py-2 text-xs text-gray-500 text-center">{new Date(fb.createdAt).toLocaleString()}</td>
                    <td className="px-4 py-2 text-center">
                      <button
                        className="bg-blue-500 text-white px-3 py-1 rounded-lg font-semibold hover:bg-blue-600 transition-colors"
                        onClick={e => { e.stopPropagation(); setSelected(fb); }}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {/* Feedback Detail Modal */}
        {selected && (
          <FeedbackDetailModal
            feedback={selected}
            onClose={() => setSelected(null)}
            onAction={fetchFeedbacks}
            token={token}
          />
        )}
      </div>
    </div>
  );
} 