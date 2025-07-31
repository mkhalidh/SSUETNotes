import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const statusColors = {
  Pending: 'bg-yellow-100 text-yellow-800',
  Seen: 'bg-blue-100 text-blue-800',
  Replied: 'bg-green-100 text-green-800',
  Published: 'bg-purple-100 text-purple-800',
  Spam: 'bg-red-100 text-red-800',
};

export default function FeedbackDetailModal({ feedback, onClose, onAction, token }) {
  const [reply, setReply] = useState({ topic: '', email: '', message: '' });
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState('');
  const [refFeedback, setRefFeedback] = useState(null);
  const [studentHistory, setStudentHistory] = useState([]);
  const [editingReply, setEditingReply] = useState(false);

  // Fetch referenced feedback if exists
  useEffect(() => {
    if (feedback.referenceFeedbackId) {
      axios.get(`/api/feedback/${feedback.referenceFeedbackId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(res => setRefFeedback(res.data.data))
        .catch(() => setRefFeedback(null));
    } else {
      setRefFeedback(null);
    }
  }, [feedback.referenceFeedbackId, token]);

  // Fetch all feedbacks from the same student
  useEffect(() => {
    if (feedback.student?.userId) {
      axios.get('/api/feedback', {
        headers: { Authorization: `Bearer ${token}` },
        params: { student: feedback.student.email }
      })
        .then(res => setStudentHistory(res.data.data.filter(fb => fb.feedbackId !== feedback.feedbackId)))
        .catch(() => setStudentHistory([]));
    } else {
      setStudentHistory([]);
    }
  }, [feedback.student?.userId, feedback.feedbackId, feedback.student?.email, token]);

  // For editing reply
  useEffect(() => {
    if (feedback.adminReply && feedback.status === 'Replied') {
      setReply({
        topic: feedback.adminReply.topic || '',
        email: feedback.adminReply.email || '',
        message: feedback.adminReply.message || ''
      });
    }
  }, [feedback.adminReply, feedback.status]);

  const handleMarkSeen = async () => {
    setActionLoading('seen');
    try {
      await axios.patch(`/api/feedback/${feedback.feedbackId}/status`, { status: 'Seen' }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Marked as seen');
      onAction && onAction();
      onClose();
    } catch (err) {
      toast.error('Failed to mark as seen');
    } finally {
      setActionLoading('');
    }
  };

  const handlePublish = async () => {
    setActionLoading('publish');
    try {
      await axios.patch(`/api/feedback/${feedback.feedbackId}/publish`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Feedback published');
      onAction && onAction();
      onClose();
    } catch (err) {
      toast.error('Failed to publish');
    } finally {
      setActionLoading('');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this feedback?')) return;
    setActionLoading('delete');
    try {
      await axios.delete(`/api/feedback/${feedback.feedbackId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Feedback deleted');
      onAction && onAction();
      onClose();
    } catch (err) {
      toast.error('Failed to delete');
    } finally {
      setActionLoading('');
    }
  };

  const handleFlagSpam = async () => {
    if (!window.confirm('Flag this feedback as spam?')) return;
    setActionLoading('spam');
    try {
      await axios.patch(`/api/feedback/${feedback.feedbackId}/status`, { status: 'Spam' }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Flagged as spam');
      onAction && onAction();
      onClose();
    } catch (err) {
      toast.error('Failed to flag as spam');
    } finally {
      setActionLoading('');
    }
  };

  const handleReply = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post(`/api/feedback/${feedback.feedbackId}/reply`, reply, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success(editingReply ? 'Reply updated' : 'Reply sent');
      onAction && onAction();
      onClose();
    } catch (err) {
      toast.error('Failed to send reply');
    } finally {
      setLoading(false);
      setEditingReply(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40 font-sans p-2 sm:p-0" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-lg max-w-2xl w-full p-4 sm:p-8 relative max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <button className="absolute top-2 right-2 text-gray-400 hover:text-gray-700 text-2xl" onClick={onClose}>&times;</button>
        <div className="font-bold text-lg mb-2 text-[#6c63ff]">Feedback Details</div>
        <div className="mb-2"><b>Feedback ID:</b> {feedback.feedbackId}</div>
        <div className="mb-2"><b>Topic:</b> {feedback.topic}</div>
        <div className="mb-2"><b>Subject:</b> {feedback.subject}</div>
        <div className="mb-2"><b>Message:</b> <span className="whitespace-pre-line">{feedback.message}</span></div>
        <div className="mb-2"><b>Status:</b> <span className={`px-2 py-1 rounded-lg text-xs font-bold ${statusColors[feedback.status] || 'bg-gray-100 text-gray-800'}`}>{feedback.status}</span></div>
        <div className="mb-2"><b>Date:</b> {new Date(feedback.createdAt).toLocaleString()}</div>
        <div className="mb-2"><b>Student:</b> {feedback.student?.name} ({feedback.student?.email})</div>
        
        <div className="mb-2"><b>WhatsApp:</b> {feedback.student?.whatsapp || feedback.student?.phone || 'N/A'}</div>
        <div className="mb-2"><b>Subscription:</b> {feedback.student?.subscriptionStatus || feedback.student?.subscription?.plan || 'Null'}</div>
        <div className="mb-2"><b>Profile Image:</b> {(feedback.student?.profileImage || feedback.student?.profileImageUrl)
          ? (
              <img
                src={
                  (feedback.student.profileImage || feedback.student.profileImageUrl).startsWith('http')
                    ? (feedback.student.profileImage || feedback.student.profileImageUrl)
                    : `http://localhost:5000${feedback.student.profileImage || feedback.student.profileImageUrl}`
                }
                alt="Profile"
                className="w-10 h-10 rounded-full inline ml-2"
              />
            )
          : (
              <img src="/default.png" alt="Profile" className="w-10 h-10 rounded-full inline ml-2 opacity-50" />
            )}
        </div>
        {/* Reference Feedback */}
        {feedback.referenceFeedbackId && (
          <div className="mb-2">
            <b>Reference Feedback:</b> {refFeedback ? (
              <button className="text-blue-600 underline ml-2" onClick={() => setRefFeedback(null) || onClose() || setTimeout(() => window.dispatchEvent(new CustomEvent('openFeedbackModal', { detail: refFeedback })), 0)}>
                {refFeedback.feedbackId}
              </button>
            ) : (
              <span className="text-gray-400 ml-2">Loading...</span>
            )}
          </div>
        )}
        {/* Student Feedback History */}
        {studentHistory.length > 0 && (
          <div className="mb-2">
            <b>Other Feedbacks by Student:</b>
            <ul className="list-disc ml-6">
              {studentHistory.map(fb => (
                <li key={fb.feedbackId}>
                  <button className="text-blue-600 underline" onClick={() => onClose() || setTimeout(() => window.dispatchEvent(new CustomEvent('openFeedbackModal', { detail: fb })), 0)}>
                    {fb.feedbackId} - {fb.topic}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
        {/* Actions */}
        <div className="flex flex-wrap gap-3 mt-4 mb-4">
          {feedback.status !== 'Seen' && (
            <button
              className="px-4 py-2 bg-blue-500 text-white rounded-lg font-semibold hover:bg-blue-600 transition-colors"
              onClick={handleMarkSeen}
              disabled={actionLoading === 'seen'}
            >
              {actionLoading === 'seen' ? 'Marking...' : 'Mark as Seen'}
            </button>
          )}
          {feedback.status !== 'Published' && (
            <button
              className="px-4 py-2 bg-purple-500 text-white rounded-lg font-semibold hover:bg-purple-600 transition-colors"
              onClick={handlePublish}
              disabled={actionLoading === 'publish'}
            >
              {actionLoading === 'publish' ? 'Publishing...' : 'Publish'}
            </button>
          )}
          <button
            className="px-4 py-2 bg-red-500 text-white rounded-lg font-semibold hover:bg-red-600 transition-colors"
            onClick={handleDelete}
            disabled={actionLoading === 'delete'}
          >
            {actionLoading === 'delete' ? 'Deleting...' : 'Delete'}
          </button>
          <button
            className="px-4 py-2 bg-yellow-500 text-white rounded-lg font-semibold hover:bg-yellow-600 transition-colors"
            onClick={handleFlagSpam}
            disabled={actionLoading === 'spam'}
          >
            {actionLoading === 'spam' ? 'Flagging...' : 'Flag as Spam'}
          </button>
        </div>
        {/* Reply Section */}
        <div className="mt-6">
          <div className="font-semibold text-[#6c63ff] mb-2">Admin Reply</div>
          {feedback.adminReply && feedback.status === 'Replied' && !editingReply ? (
            <div className="bg-blue-50 rounded-lg p-3 mb-2">
              <div className="mb-1"><b>Topic:</b> {feedback.adminReply.topic}</div>
              <div className="mb-1"><b>Email:</b> {feedback.adminReply.email}</div>
              <div className="mb-1"><b>Message:</b> <span className="whitespace-pre-line">{feedback.adminReply.message}</span></div>
              <div className="mb-1 text-xs text-gray-500">Replied At: {feedback.adminReply.repliedAt ? new Date(feedback.adminReply.repliedAt).toLocaleString() : '—'}</div>
              <button className="mt-2 px-3 py-1 bg-green-500 text-white rounded-lg font-semibold hover:bg-green-600 transition-colors" onClick={() => setEditingReply(true)}>Edit Reply</button>
            </div>
          ) : (
            <form onSubmit={handleReply} className="space-y-3">
              <input
                type="text"
                placeholder="Reply Topic"
                className="w-full border rounded-lg px-3 py-2 font-sans text-base"
                value={reply.topic}
                onChange={e => setReply({ ...reply, topic: e.target.value })}
                required
              />
              <input
                type="email"
                placeholder="Reply Email"
                className="w-full border rounded-lg px-3 py-2 font-sans text-base"
                value={reply.email}
                onChange={e => setReply({ ...reply, email: e.target.value })}
                required
              />
              <textarea
                placeholder="Reply Message"
                className="w-full border rounded-lg p-2 font-sans text-base"
                value={reply.message}
                onChange={e => setReply({ ...reply, message: e.target.value })}
                required
                rows={3}
              />
              <button
                type="submit"
                className="bg-green-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-600 transition-colors w-full sm:w-auto"
                disabled={loading}
              >
                {loading ? (editingReply ? 'Updating...' : 'Sending...') : (editingReply ? 'Update Reply' : 'Send Reply')}
              </button>
              {editingReply && (
                <button type="button" className="ml-2 text-gray-500 underline" onClick={() => setEditingReply(false)}>Cancel</button>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  );
} 