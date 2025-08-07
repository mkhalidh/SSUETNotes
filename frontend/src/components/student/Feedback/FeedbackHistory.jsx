import React, { useEffect, useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useSelector } from 'react-redux';

const statusColors = {
  Pending: 'bg-yellow-100 text-yellow-800',
  Seen: 'bg-blue-100 text-blue-800',
  Replied: 'bg-green-100 text-green-800',
  Published: 'bg-purple-100 text-purple-800',
};

export default function FeedbackHistory() {
  const { token } = useSelector((state) => state.auth) || {};
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(null);
  const [markingHelpful, setMarkingHelpful] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError(null);
    axios.get('/api/feedback/my', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => setFeedbacks(res.data.data || []))
      .catch(err => setError(err.response?.data?.message || 'Failed to load feedback history'))
      .finally(() => setLoading(false));
  }, [token]);

  const handleMarkHelpful = async (feedbackId) => {
    setMarkingHelpful(true);
    try {
      await axios.patch(`/api/feedback/${feedbackId}/helpful`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Marked as helpful!');
      setFeedbacks(fbs => fbs.map(f => f.feedbackId === feedbackId ? { ...f, adminReply: { ...f.adminReply, helpful: true } } : f));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to mark as helpful');
    } finally {
      setMarkingHelpful(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#111111] font-sans py-8">
      <div className="dark-card rounded-2xl shadow p-4 sm:p-6 md:p-8 max-w-3xl mx-auto w-full">
        <h2 className="text-2xl font-bold mb-4 font-sans text-[#3b82f6]">Your Feedback History</h2>
        {loading ? (
          <div className="text-center text-gray-500">Loading...</div>
        ) : error ? (
          <div className="text-center text-red-500">{error}</div>
        ) : feedbacks.length === 0 ? (
          <div className="text-center text-gray-500">No feedback submitted yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full table-auto font-sans">
              <thead>
                <tr className="text-[#a0a0a0]  rounded-2xl">
                  <th className="px-4 py-2 text-center font-bold">Feedback ID</th>
                  <th className="px-4 py-2 text-center font-bold">Topic</th>
                  <th className="px-4 py-2 text-center font-bold">Subject</th>
                  <th className="px-4 py-2 text-center font-bold">Status</th>
                  <th className="px-4 py-2 text-center font-bold">Date</th>
                  <th className="px-4 py-2 text-center font-bold">Action</th>
                </tr>
              </thead>
              <tbody>
                {feedbacks.map(fb => (
                  <tr key={fb.feedbackId} className="border-b hover:bg-[#ecebfc] text-white cursor-pointer" onClick={() => setSelected(fb)}>
                    <td className="px-4 py-2 text-blue-700 font-semibold text-center">{fb.feedbackId}</td>
                    <td className="px-4 py-2 text-center">{fb.topic}</td>
                    <td className="px-4 py-2 text-center">{fb.subject}</td>
                    <td className="px-4 py-2 text-center">
                      <span className={`px-2 py-1 rounded-lg text-xs font-bold ${statusColors[fb.status] || 'bg-gray-100 text-gray-800'}`}>{fb.status}</span>
                    </td>
                    <td className="px-4 py-2 text-xs text-gray-500 text-center">{new Date(fb.createdAt).toLocaleString()}</td>
                    <td className="px-4 py-2 text-center">
                      {fb.adminReply && fb.status === 'Replied' && !fb.adminReply.helpful && (
                        <button
                          className="bg-green-500 text-white px-3 py-1 rounded-lg font-semibold hover:bg-green-600 transition-colors"
                          onClick={e => { e.stopPropagation(); handleMarkHelpful(fb.feedbackId); }}
                          disabled={markingHelpful}
                        >
                          {markingHelpful ? 'Marking...' : 'Mark as Helpful'}
                        </button>
                      )}
                      {fb.adminReply && fb.adminReply.helpful && (
                        <span className="text-green-700 font-semibold">Helpful</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {/* Feedback Detail Modal */}
        {selected && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40 font-sans p-2 sm:p-0" onClick={() => setSelected(null)}>
            <div className="dark-card text-white rounded-2xl shadow-lg max-w-lg w-full p-4 sm:p-6 relative" onClick={e => e.stopPropagation()}>
              <button className="absolute top-2 right-2 text-gray-400 hover:text-gray-700 text-2xl" onClick={() => setSelected(null)}>&times;</button>
              <div className="font-bold text-lg mb-2 text-[#3b82f6]">Feedback Details</div>
              <div className="mb-2"><b className="text-[#3b82f6]">Feedback ID:</b> <span className="text-[#3b82f6]">{selected.feedbackId}</span></div>
              <div className="mb-2"><b>Topic:</b> <span className='text-[#a0a0a0]'>{selected.topic}</span></div>
              <div className="mb-2"><b>Subject:</b> <span className='text-[#a0a0a0]'> {selected.subject} </span></div>
              <div className="mb-2"><b>Message:</b> <span className="whitespace-pre-line text-[#a0a0a0]">{selected.message}</span></div>
              <div className="mb-2"><b>Status:</b> <span className={`px-2 py-1 rounded-lg  text-xs font-bold ${statusColors[selected.status] || 'bg-gray-100 text-gray-800'}`}>{selected.status}</span></div>
              <div className="mb-2"><b>Date:</b>  <span className='text-[#a0a0a0]'>{new Date(selected.createdAt).toLocaleString()}</span></div>
              {selected.adminReply && (
                <div className="mt-4 p-3 bg-[#2c2c2c] rounded-lg text-white ">
                  <div className="font-semibold border rounded-2xl px-2 py-1 w-1/3 text-center text-blue-50 mb-1">Admin Reply</div>
                  <div className="mb-1"><b>Topic:</b> {selected.adminReply.topic}</div>
                  <div className="mb-1"><b>Email:</b> {selected.adminReply.email}</div>
                  <div className="mb-1"><b>Message:</b> <span className="whitespace-pre-line">{selected.adminReply.message}</span></div>
                  <div className="mb-1 text-xs text-gray-500">Replied At: {selected.adminReply.repliedAt ? new Date(selected.adminReply.repliedAt).toLocaleString() : '—'}</div>
                  {selected.adminReply.helpful ? (
                    <div className="text-green-700 font-semibold mt-2">You marked this reply as helpful.</div>
                  ) : (
                    selected.status === 'Replied' && (
                      <button
                        className="bg-green-500 text-white px-3 py-1 rounded-lg font-semibold hover:bg-green-600 transition-colors mt-2"
                        onClick={() => handleMarkHelpful(selected.feedbackId)}
                        disabled={markingHelpful}
                      >
                        {markingHelpful ? 'Marking...' : 'Mark as Helpful'}
                      </button>
                    )
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
} 