import React, { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useSelector } from 'react-redux';

export default function FeedbackForm({ onFeedbackSubmitted }) {
  const { user, token } = useSelector((state) => state.auth) || {};
  const [form, setForm] = useState({
    topic: '',
    subject: '',
    message: '',
    referenceFeedbackId: ''
  });
  const [feedbackId, setFeedbackId] = useState(null);
  const [loading, setLoading] = useState(false);

  // Auto-fill user info (display only)
  const studentInfo = user ? {
    name: user.name,
    email: user.email,
    whatsapp: user.phone || 'N/A', // WhatsApp is phone
    subscriptionStatus: user.subscription?.plan || user.subscriptionStatus || 'N/A',
    profileImage: user.profileImage || user.profileImageUrl || '',
    username: user.name // Username is the name
  } : {};

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post('/api/feedback', form, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFeedbackId(res.data.data.feedbackId);
      toast.success(`Feedback submitted! Your ID: ${res.data.data.feedbackId}`);
      setForm({ topic: '', subject: '', message: '', referenceFeedbackId: '' });
      if (onFeedbackSubmitted) onFeedbackSubmitted();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#111111] font-sans py-8">
      <div className="dark-card rounded-2xl shadow p-4 sm:p-6 md:p-8 max-w-xl mx-auto w-full">
        <h2 className="text-2xl font-bold mb-4 font-sans text-white">Submit Feedback</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input name="topic" value={form.topic} onChange={handleChange} placeholder="Topic" required className="w-full border rounded-lg px-3 py-2 dark-input text-white font-sans text-base" />
          <input name="subject" value={form.subject} onChange={handleChange} placeholder="Subject" className="w-full border rounded-lg px-3 dark-input text-white py-2 font-sans text-base" />
          <textarea name="message" value={form.message} onChange={handleChange} placeholder="Message" required className="w-full border rounded-lg p-2 dark-input text-white font-sans text-base" rows={3} />
          <input name="referenceFeedbackId" value={form.referenceFeedbackId} onChange={handleChange} placeholder="Reference Feedback ID (optional)" className="w-full dark-input text-white border rounded-lg px-3 py-2 font-sans text-base" />
          <button type="submit" className="bg-[#3b82f6] text-white px-4 py-2 rounded-lg font-semibold hover:bg-[#5ad1e6] transition-colors w-full sm:w-auto" disabled={loading}>
            {loading ? 'Submitting...' : 'Submit Feedback'}
          </button>
        </form>
        {feedbackId && (
          <div className="mt-4 text-green-600  font-semibold">
            <span className="text-[#3b82f6]">Your Feedback ID:</span> {feedbackId}
          </div>
        )}
        <div className="mt-6  w-1/2 bg-[#2c2c2c] rounded-2xl p-3 ">
          <h3 className="font-semibold mb-2  text-white">Your Info</h3>
          <ul className="text-sm text-white">
            <li><b>Name:</b> {studentInfo.name || <span className="text-gray-400">N/A</span>}</li>
            <li><b>Email:</b> {studentInfo.email || <span className="text-gray-400">N/A</span>}</li>
            <li><b>WhatsApp:</b> {studentInfo.whatsapp || <span className="text-gray-400">N/A</span>}</li>
            <li><b>Subscription:</b> {studentInfo.subscriptionStatus || <span className="text-gray-400">N/A</span>}</li>
            <li><b>Username:</b> {studentInfo.username || <span className="text-gray-400">N/A</span>}</li>
            <li><b>Profile Image:</b> {studentInfo.profileImage ? (
              <img
                src={
                  studentInfo.profileImage.startsWith('http')
                    ? studentInfo.profileImage
                    : `http://localhost:5000${studentInfo.profileImage}`
                }
                alt="Profile"
                className="w-10 h-10 rounded-full inline ml-2"
              />
            ) : (
              <span className="text-gray-400">N/A</span>
            )}
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
} 