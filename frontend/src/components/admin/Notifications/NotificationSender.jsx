import React, { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useSelector } from 'react-redux';
import { Helmet } from 'react-helmet';
import NotificationList from './NotificationList';

const roles = ['student', 'teacher', 'admin'];

export default function NotificationPanel() {
  const [activeTab, setActiveTab] = useState('create');
  const [message, setMessage] = useState('');
  const [image, setImage] = useState(null);
  const [targetRoles, setTargetRoles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [subject, setSubject] = useState('');
  const { user, token } = useSelector((state) => state.auth) || {};
  const senderEmail = user?.email || '';

  const uploadNotificationImage = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await axios.post('/api/uploads/notifications', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return res.data.notificationUrl;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!subject || !message || targetRoles.length === 0) {
      toast.error('Subject, message, and at least one role are required');
      return;
    }
    
    setLoading(true);
    try {
      let notificationUrl = '';
      if (image) {
        notificationUrl = await uploadNotificationImage(image);
      }

      const formData = new FormData();
      formData.append('subject', subject);
      formData.append('message', message);
      targetRoles.forEach(role => formData.append('targetRoles[]', role));
      if (notificationUrl) {
        formData.append('notificationUrl', notificationUrl);
      }
      
      await axios.post('/api/notifications/create', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`
        }
      });
      toast.success('Notification sent!');
      setMessage('');
      setSubject('');
      setImage(null);
      setTargetRoles([]);
    } catch (err) {
      console.error('Notification error:', err.response?.data);
      toast.error(err.response?.data?.error || 'Failed to send notification');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f5f6fa] font-sans">
      <div className="flex justify-center gap-4 mb-6 mt-4">
        <button
          className={`px-4 py-2 rounded-lg font-semibold border transition-colors duration-150 ${activeTab === 'create' ? 'bg-[#6c63ff] text-white' : 'bg-white text-[#6c63ff] hover:bg-[#ecebfc]'}`}
          onClick={() => setActiveTab('create')}
        >
          Create Notification
        </button>
        <button
          className={`px-4 py-2 rounded-lg font-semibold border transition-colors duration-150 ${activeTab === 'show' ? 'bg-[#6c63ff] text-white' : 'bg-white text-[#6c63ff] hover:bg-[#ecebfc]'}`}
          onClick={() => setActiveTab('show')}
        >
          Show Notifications
        </button>
      </div>
      {activeTab === 'create' ? (
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow p-4 sm:p-6 md:p-8 max-w-xl mx-auto w-full">
          <Helmet>
            <title>Send Notification | Admin | SSUET Notes Platform</title>
            <meta name="description" content="Send notifications to students, teachers, or admins from the SSUET Notes admin panel. Attach images and target specific roles." />
            <meta name="keywords" content="admin, send notification, SSUET, notes, educational platform, notification, dashboard, user roles" />
            <meta name="robots" content="noindex, nofollow" />
            {/* Open Graph */}
            <meta property="og:title" content="Send Notification | Admin | SSUET Notes Platform" />
            <meta property="og:description" content="Send notifications to students, teachers, or admins from the SSUET Notes admin panel. Attach images and target specific roles." />
            <meta property="og:type" content="website" />
            <meta property="og:site_name" content="SSUET Notes Platform" />
            <meta property="og:url" content="https://ssuetnotes.com/admin/send-notification" />
            {/* Twitter Card */}
            <meta name="twitter:card" content="summary" />
            <meta name="twitter:title" content="Send Notification | Admin | SSUET Notes Platform" />
            <meta name="twitter:description" content="Send notifications to students, teachers, or admins from the SSUET Notes admin panel." />
            {/* Custom Meta */}
            <meta name="admin-panel-section" content="send-notification" />
          </Helmet>
          <h2 className="text-2xl font-bold mb-4 font-sans">Send Notification</h2>
          {/* Sender Email */}
          <div className="mb-4">
            <label className="block font-semibold mb-1 font-sans">Sender Email:</label>
            <input
              type="email"
              value={senderEmail}
              readOnly
              className="w-full border rounded-lg px-3 py-2 bg-gray-100 cursor-not-allowed font-sans text-base"
            />
          </div>
          {/* Subject */}
          <input
            type="text"
            placeholder="Subject"
            className="w-full border rounded-lg px-3 py-2 mb-4 font-sans text-base"
            value={subject}
            onChange={e => setSubject(e.target.value)}
            required
          />
          <textarea
            className="w-full border rounded-lg p-2 font-sans text-base mb-4"
            placeholder="Write your notification message..."
            value={message}
            onChange={e => setMessage(e.target.value)}
            required
            rows={3}
          />
          <input
            type="file"
            accept="image/*"
            onChange={e => setImage(e.target.files[0])}
            className="mb-4"
          />
          <div className="mb-4">
            <label className="font-semibold font-sans">Target Roles:</label>
            <div className="flex gap-4 mt-2 flex-wrap">
              {roles.map(role => (
                <label key={role} className="flex items-center gap-1 font-sans">
                  <input
                    type="checkbox"
                    value={role}
                    checked={targetRoles.includes(role)}
                    onChange={e => {
                      if (e.target.checked) setTargetRoles([...targetRoles, role]);
                      else setTargetRoles(targetRoles.filter(r => r !== role));
                    }}
                  />
                  {role.charAt(0).toUpperCase() + role.slice(1)}
                </label>
              ))}
            </div>
          </div>
          <button type="submit" className="bg-[#6c63ff] text-white px-4 py-2 rounded-lg font-semibold hover:bg-[#5ad1e6] transition-colors w-full sm:w-auto" disabled={loading}>
            {loading ? 'Sending...' : 'Send Notification'}
          </button>
        </form>
      ) : (
        <NotificationList />
      )}
    </div>
  );
}