import React, { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, NavLink, Routes, Route, useLocation } from 'react-router-dom';
import axios from 'axios';
import { logout } from '../redux/slices/authSlice';
import { Helmet } from 'react-helmet';
import {
  BookOpenIcon,
  MagnifyingGlassIcon,
  AcademicCapIcon,
  ChartBarIcon,
  ArrowLeftOnRectangleIcon,
  EyeIcon,
  ArrowDownTrayIcon,
  BellIcon,
  UserIcon,
  StarIcon
} from '@heroicons/react/24/outline';
import Notes from '../components/student/Notes';
import Videos from '../components/student/Videos';
import VideoDetails from '../components/student/VideoDetails';
import SavedContent from '../components/student/SavedContent';
import ProfileSection from '../components/student/ProfileSection';
import SubscriptionStatus from '../components/SubscriptionStatus';
import { io } from 'socket.io-client';
import FeedbackForm from '../components/student/FeedbackForm';
import FeedbackHistory from '../components/student/FeedbackHistory';
import NotePreview from '../components/student/NotePreview';
import PaymentProofForm from '../components/PaymentProofForm';
import PaymentStatus from '../components/student/PaymentStatus';
import AuthDebug from '../components/student/AuthDebug';


const sections = [
  { key: 'dashboard', label: 'Dashboard Overview', icon: <ChartBarIcon className="w-5 h-5 mr-2" /> },
  { key: 'notes', label: 'Notes', icon: <BookOpenIcon className="w-5 h-5 mr-2" /> },
  { key: 'videos', label: 'Videos', icon: <AcademicCapIcon className="w-5 h-5 mr-2" /> },
  { key: 'saved', label: 'Saved Content', icon: <ArrowDownTrayIcon className="w-5 h-5 mr-2" /> },
  { key: 'payment', label: 'Payment Verification', icon: <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg> },
  { key: 'profile', label: 'My Profile', icon: <UserIcon className="w-5 h-5 mr-2" /> },
  { key: 'feedback', label: 'Feedback', icon: <StarIcon className="w-5 h-5 mr-2" /> },
];

const StudentDashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentContent, setRecentContent] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const { user, token } = useSelector((state) => state.auth);
  const currentUserId = user?._id;
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  // Define handleLogout before any usage
  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [notifDropdownLoading, setNotifDropdownLoading] = useState(false);
  const [recentNotifications, setRecentNotifications] = useState([]);
  const [selectedNotification, setSelectedNotification] = useState(null);
  const notifDropdownRef = useRef();
  const [featuredNotes, setFeaturedNotes] = useState([]);
  const [feedbackTab, setFeedbackTab] = useState('form');

  if (user && user.isVerified === false) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f5f6fa] font-sans">
        <div className="bg-white rounded-2xl shadow-lg p-10 flex flex-col items-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Please wait for admin verification</h2>
          <p className="text-gray-600 mb-6">Your account is pending verification by the admin. You will be notified once approved.</p>
          <button
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-lg font-medium text-red-600 bg-white border border-red-200 hover:bg-red-50 transition-colors"
            onClick={handleLogout}
            title="Logout"
          >
            <ArrowLeftOnRectangleIcon className="w-5 h-5" />
            <span className="text-red-600">Logout</span>
          </button>
        </div>
      </div>
    );
  }

  // Fetch dashboard data
  useEffect(() => {
    // Only fetch when on the dashboard overview route
    if (location.pathname === '/student' || location.pathname === '/student/') {
      setLoading(true);
      setError(null);
      Promise.all([
        axios.get('/api/teacher-content/filter?status=approved&limit=5', { headers: { Authorization: `Bearer ${token}` } }),
        axios.get('/api/notifications/unread/count', { headers: { Authorization: `Bearer ${token}` } }),
        axios.get('/api/users/saved/count', { headers: { Authorization: `Bearer ${token}` } })
      ])
        .then(([contentRes, notifRes, savedCountRes]) => {
          const contentData = contentRes.data.data || [];
          // Count notes and videos
          const notesCount = contentData.filter(item => item.fileType && item.fileType.includes('note')).length;
          const videosCount = contentData.filter(item => item.fileType && item.fileType.includes('video')).length;
          // Real saved items count
          const savedNotes = savedCountRes.data.savedNotes || 0;
          const savedVideos = savedCountRes.data.savedVideos || 0;
          const savedItemsCount = savedNotes + savedVideos;
          setRecentContent(contentData);
          setStats({
            notes: notesCount,
            videos: videosCount,
            saved: savedItemsCount,
          });
          setUnreadCount(notifRes.data.data.count || 0);
        })
        .catch((err) => setError(err.response?.data?.message || 'Failed to load dashboard data'))
        .finally(() => setLoading(false));
    }
  }, [token, location.pathname]);

  // Fetch featured notes on dashboard load
  useEffect(() => {
      axios.get('/api/featured-notes/active', { headers: { Authorization: `Bearer ${token}` } })
        .then(res => setFeaturedNotes(res.data.data || []))
        .catch(() => setFeaturedNotes([]));
  }, [token]);

  // Real-time notifications with Socket.IO
  useEffect(() => {
    if (!user?._id || !user?.role) return;
    const socket = io('http://localhost:5000', { transports: ['websocket', 'polling'] });
    socket.on('connect', () => {
      console.log('Socket connected');
      console.log('Registering user', user._id, 'and role', user.role);
      socket.emit('register', user._id);
      socket.emit('register', user.role);
    });
    socket.on('new-notification', (notification) => {
      console.log('Received new-notification', notification);
      setRecentNotifications((prev) => [notification, ...prev]);
      setUnreadCount((prev) => prev + 1);
    });
    return () => {
      socket.disconnect();
    };
  }, [user?._id, user?.role]);

  // Fetch recent notifications when dropdown opens
  useEffect(() => {
    // Always refetch notifications when on dashboard overview
    if (location.pathname === '/student' || location.pathname === '/student/') {
      setNotifDropdownLoading(true);
      axios.get('/api/notifications', {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(res => setRecentNotifications(res.data.data || []))
        .catch(() => setRecentNotifications([]))
        .finally(() => setNotifDropdownLoading(false));
      // Also refetch unread count
      axios.get('/api/notifications/unread/count', { headers: { Authorization: `Bearer ${token}` } })
        .then(res => setUnreadCount(res.data.data.count || 0))
        .catch(() => setUnreadCount(0));
    }
  }, [location.pathname, token]);

  useEffect(() => {
    if (selectedNotification && (!selectedNotification.readBy || !selectedNotification.readBy.includes(currentUserId))) {
      // Auto mark as read when modal opens
      handleMarkAsRead(selectedNotification._id);
    }
  }, [selectedNotification]);

  // Mark a notification as read
  const handleMarkAsRead = async (id) => {
    try {
      await axios.put(`/api/notifications/${id}/read`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setRecentNotifications((prev) =>
        prev.map(n =>
          n._id === id
            ? { ...n, readBy: [...(n.readBy || []), currentUserId] }
            : n
        )
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      // Optionally show error
    }
  };

  

  // Modal close handler
  const handleCloseModal = () => setSelectedNotification(null);

  const DashboardOverview = ({ stats, loading, error, featuredNotes, recentContent }) => (
    <section>
      <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-8">
        <h2 className="text-3xl font-bold text-gray-800 mb-4 md:mb-0">Dashboard Overview</h2>
      </div>
      {loading ? (
        <div>Loading dashboard data...</div>
      ) : error ? (
        <div className="text-red-600">{error}</div>
      ) : stats ? (
        <>
          {/* Dashboard Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            <div className="bg-gradient-to-tr from-[#3b82f6] to-[#60a5fa] rounded-2xl shadow-lg p-6 flex flex-col justify-between items-center h-48">
              <div className="flex flex-col items-center justify-center flex-1">
                <BookOpenIcon className="w-12 h-12 text-white bg-[#60a5fa] rounded-full p-2 mb-2" />
                <span className="text-white text-lg font-semibold text-center">Notes Available</span>
              </div>
              <div className="text-6xl font-extrabold text-white text-center">{stats.notes}</div>
            </div>
            <div className="bg-gradient-to-tr from-[#10b981] to-[#34d399] rounded-2xl shadow-lg p-6 flex flex-col justify-between items-center h-48">
              <div className="flex flex-col items-center justify-center flex-1">
                <AcademicCapIcon className="w-12 h-12 text-white bg-[#34d399] rounded-full p-2 mb-2" />
                <span className="text-white text-lg font-semibold text-center">Videos Available</span>
              </div>
              <div className="text-6xl font-extrabold text-white text-center">{stats.videos}</div>
            </div>
            <div className="bg-gradient-to-tr from-[#f59e0b] to-[#fbbf24] rounded-2xl shadow-lg p-6 flex flex-col justify-between items-center h-48">
              <div className="flex flex-col items-center justify-center flex-1">
                <ArrowDownTrayIcon className="w-12 h-12 text-white bg-[#fbbf24] rounded-full p-2 mb-2" />
                <span className="text-white text-lg font-semibold text-center">Saved Items</span>
              </div>
              <div className="text-6xl font-extrabold text-white text-center">{stats.saved}</div>
            </div>
          </div>
          {/* Featured Section */}
          <div className="mb-10">
            <h3 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
              <StarIcon className="w-7 h-7 text-yellow-400" />
              Featured Notes
            </h3>
            {featuredNotes.length === 0 ? (
              <div className="text-gray-500 text-center py-8">No featured notes at the moment.</div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {featuredNotes.map(note => (
                  <div key={note._id} className="bg-white rounded-2xl shadow-lg p-6 flex flex-col h-full border border-yellow-100 hover:shadow-xl transition-shadow">
                    <div className="flex items-center gap-2 mb-2">
                      <StarIcon className="w-6 h-6 text-yellow-400" />
                      <span className="font-semibold text-lg text-gray-800">{note.customTitle || note.title}</span>
                    </div>
                    <div className="text-gray-600 mb-2">{note.customDescription || note.description}</div>
                    <div className="text-sm text-gray-500 mb-1">Technology: <span className="font-medium text-gray-700">{note.subject}</span></div>
                    <div className="text-sm text-gray-500 mb-1">Semester: <span className="font-medium text-gray-700">{note.semester}</span></div>
                    <div className="text-sm text-gray-500 mb-1">Teacher: <span className="font-medium text-gray-700">{note.teacherName}</span></div>
                    <div className="text-sm text-gray-500 mb-1">University: <span className="font-medium text-gray-700">{note.university}</span></div>
                    <div className="text-xs text-gray-400 mb-2">{note.featureStartDate ? `Featured: ${new Date(note.featureStartDate).toLocaleDateString()} - ${note.featureEndDate ? new Date(note.featureEndDate).toLocaleDateString() : ''}` : ''}</div>
                    <a
                      href={note.fileUrl || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-auto inline-block px-4 py-2 bg-yellow-400 text-white rounded-lg font-semibold shadow hover:bg-yellow-500 transition-colors text-center"
                    >
                      View Note
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
          {/* Recent Content */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="font-semibold mb-4 text-gray-800">Recent Content</h3>
            {recentContent.length === 0 ? (
              <div className="text-gray-500 text-center">No recent content available</div>
            ) : (
              <div className="space-y-4">
                {recentContent.map((content) => (
                  <div key={content._id} className="flex items-center gap-4 p-4 border rounded-lg">
                    <div className="flex-shrink-0">
                      {content.fileType.includes('video') ? (
                        <svg className="w-8 h-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                      ) : (
                        <BookOpenIcon className="w-8 h-8 text-green-500" />
                      )}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-800">{content.title}</h4>
                      <p className="text-sm text-gray-600">
                        {content.subject} | Views: {content.viewCount || 0} | Downloads: {content.downloadCount || 0}
                      </p>
                    </div>
                    <div>
                      <a
                        href={content.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600 transition-colors"
                      >
                        View
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      ) : null}
    </section>
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#f5f6fa] font-sans">
      <Helmet>
        <title>Student Dashboard | SSUET Notes Platform</title>
        <meta name="description" content="Student dashboard for SSUET Notes - browse educational content, search study materials, track learning progress, and access academic resources." />
        <meta name="keywords" content="student dashboard, SSUET, notes, educational content, study materials, learning platform, academic resources, Pakistan, university notes" />
        <meta property="og:title" content="Student Dashboard | SSUET Notes Platform" />
        <meta property="og:description" content="Browse educational content, search study materials, and track your learning progress on SSUET Notes platform." />
        <meta property="og:type" content="website" />
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      {/* Top Bar */}
      <header className="flex items-center justify-between px-8 py-4 bg-[#3b82f6] shadow text-white sticky top-0 z-20">
        <div className="flex items-center   gap-4">
          
          {user?.profileImageUrl || user?.profileImage ? (
            
            <img
              src={
              
                user?.profileImageUrl
                  ? user.profileImageUrl.startsWith('http')
                    ? user.profileImageUrl
                    : `http://localhost:5000${user.profileImageUrl}`
                  : '/default.png'
              }
            
              alt={user?.name || 'Profile'}
              className="w-20 h-20 rounded-full object-cover border-2 border-white shadow"
            />
          ) : (
            <UserIcon className="w-12 h-12 rounded-full bg-white text-[#3b82f6] p-2 border-2 border-white shadow" />
          )}
          <div className="flex flex-col">
            <span className="text-2xl font-bold tracking-tight">Welcome, {user?.name || 'Student'}</span>
            <SubscriptionStatus />
          </div>
        </div>
        <div className="flex items-center gap-4 relative">
          <button
            className="relative"
            onClick={() => setShowNotifDropdown((v) => !v)}
            title="View Notifications"
          >
            <BellIcon className="w-7 h-7 text-white" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full px-1.5 border border-white">
                {unreadCount}
              </span>
            )}
          </button>
          {showNotifDropdown && (
  <div ref={notifDropdownRef} className="absolute right-0 top-full mt-2 w-96 bg-white rounded-xl shadow-2xl z-50 border border-gray-200">
    <div className="p-4 border-b bg-gray-50 rounded-t-xl font-bold text-gray-700 text-lg">Notifications</div>
    <div className="max-h-96 overflow-y-auto divide-y divide-gray-100">
      {notifDropdownLoading ? (
        <div className="p-6 text-center text-gray-400">Loading...</div>
      ) : recentNotifications.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-8 text-gray-400">
          <svg className="w-10 h-10 mb-2" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V4a2 2 0 10-4 0v1.341C7.67 7.165 6 9.388 6 12v2.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
          <span>No notifications.</span>
        </div>
      ) : (
        recentNotifications.map((n) => (
          <div
            key={n._id}
            className={`flex gap-3 items-start p-3 border-b last:border-b-0 cursor-pointer transition-colors ${n.readBy && n.readBy.includes(currentUserId) ? 'bg-white' : 'bg-blue-50'} hover:bg-gray-100`}
            onClick={() => setSelectedNotification(n)}
          >
            <div className="flex-1">
              <div className="font-bold text-sm mb-1 text-gray-700">Click to open notification</div>
              <div className="text-sm text-gray-700 truncate mb-1">{n.subject}</div>
              <div className="text-xs text-gray-400">{new Date(n.createdAt || n.timestamp).toLocaleString()}</div>
              {n.createdBy && n.createdBy.email && (
                <div className="text-xs text-gray-500 mt-1">From: {n.createdBy.email}</div>
              )}
            </div>
            {!n.readBy || !n.readBy.includes(currentUserId) ? (
              <button
                className="ml-2 text-xs text-blue-600 underline"
                onClick={e => { e.stopPropagation(); handleMarkAsRead(n._id); }}
              >
                Mark as Read
              </button>
            ) : null}
          </div>
        ))
      )}
    </div>
  </div>
)}

{/* Blur + Modal */}
{selectedNotification && (
  <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50">
    <div className="bg-white rounded-xl shadow-2xl p-6 max-w-md w-full">
      <h2 className="text-lg font-bold mb-2">{selectedNotification.subject}</h2>
      <p className="text-gray-700 mb-4">{selectedNotification.message}</p>
      <div className="flex justify-end">
        <button
          onClick={() => setSelectedNotification(null)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          Close
        </button>
      </div>
    </div>
  </div>
)}


{/* Blur + Modal */}
{selectedNotification && (
  <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50">
    <div className="bg-white rounded-xl shadow-2xl p-6 max-w-md w-full">
      <h2 className="text-lg font-bold mb-2">{selectedNotification.subject}</h2>
      <p className="text-gray-700 mb-4">{selectedNotification.message}</p>
      <div className="flex justify-end">
        <button
          onClick={() => setSelectedNotification(null)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          Close
        </button>
      </div>
    </div>
  </div>
)}

          <button
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-lg font-medium text-red-600 bg-white hover:bg-red-50 transition-colors"
            onClick={handleLogout}
            title="Logout"
          >
            <ArrowLeftOnRectangleIcon className="w-5 h-5" />
            <span className="hidden sm:inline text-red-600">Logout</span>
          </button>
        </div>
      </header>

      <div className="flex flex-1">
        {/* Sidebar */}
        <aside className="w-72 bg-white shadow-lg rounded-r-3xl flex flex-col py-8 px-6 min-h-full">
          <div className="flex items-center gap-3 mb-10">
            <span className="bg-[#3b82f6] p-2 rounded-xl">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2a4 4 0 018 0v2M5 10V6a4 4 0 014-4h6a4 4 0 014 4v4M5 10v10a2 2 0 002 2h10a2 2 0 002-2V10M5 10h14" /></svg>
            </span>
            <span className="text-xl font-bold text-[#3b82f6]">SSUET Notes Student</span>
          </div>
          <nav className="flex flex-col gap-2">
            {sections.map((section) => (
              <button
                key={section.key}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-lg font-medium transition-all ${location.pathname === `/student${section.key === 'dashboard' ? '' : '/' + section.key}` ? 'bg-[#dbeafe] text-[#3b82f6]' : 'text-gray-700 hover:bg-[#f0f0f7]'}`}
                onClick={() => navigate(`/student${section.key === 'dashboard' ? '' : '/' + section.key}`)}
              >
                {section.icon}
                {section.label}
              </button>
            ))}
            {/* Logout button removed as requested */}
          </nav>
        </aside>
        {/* Main Content */}
        <main className="flex-1 p-10">
          <Routes>
            <Route path="" element={<DashboardOverview stats={stats} loading={loading} error={error} featuredNotes={featuredNotes} recentContent={recentContent} />} />
            <Route path="notes" element={<Notes token={token} />} />
            <Route path="notes/:id" element={<NotePreview token={token} />} />
            <Route path="videos" element={<Videos token={token} />} />
            <Route path="saved" element={<SavedContent token={token} />} />
            <Route path="profile" element={<ProfileSection token={token} />} />
                    <Route path="payment" element={
          <section>
            <h2 className="text-2xl font-bold mb-6 text-[#3b82f6]">Payment Verification</h2>
            
            {/* Debug component - remove in production */}
            {/* <AuthDebug /> */}
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-white rounded-2xl shadow-lg p-8">
                <div className="text-center mb-8">
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">Submit Payment Proof</h3>
                  <p className="text-gray-600">Upload your Easypaisa payment receipt to verify your subscription</p>
                </div>
                <PaymentProofForm />
              </div>
              <div>
                <PaymentStatus />
              </div>
            </div>
          </section>
        } />
            <Route path="feedback" element={
              <section>
                <h2 className="text-2xl font-bold mb-6 text-[#3b82f6]">Feedback</h2>
                <div className="flex justify-center gap-4 mb-6 mt-4">
                  <button
                    className={`px-4 py-2 rounded-lg font-semibold border transition-colors duration-150 ${feedbackTab === 'form' ? 'bg-[#3b82f6] text-white' : 'bg-white text-[#3b82f6] hover:bg-[#dbeafe]'}`}
                    onClick={() => setFeedbackTab('form')}
                  >
                    Submit Feedback
                  </button>
                  <button
                    className={`px-4 py-2 rounded-lg font-semibold border transition-colors duration-150 ${feedbackTab === 'history' ? 'bg-[#3b82f6] text-white' : 'bg-white text-[#3b82f6] hover:bg-[#dbeafe]'}`}
                    onClick={() => setFeedbackTab('history')}
                  >
                    Feedback History
                  </button>
                </div>
                {feedbackTab === 'form' ? <FeedbackForm /> : <FeedbackHistory />}
              </section>
            } />
            <Route path="video/:id" element={<VideoDetails />} />
          </Routes>
        </main>
      </div>

      {/* Notification Modal */}
      {selectedNotification && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40 duration-300" onClick={handleCloseModal}>
          <div className=" bg-white rounded shadow-lg max-w-md w-full p-6 relative transform transition-transform duration-300 scale-95 opacity-0 animate-fade-in" onClick={e => e.stopPropagation()}>
            <button className="absolute top-2 right-2 text-gray-400 hover:text-gray-700 text-xl" onClick={handleCloseModal}>&times;</button>
            <div className="font-bold text-lg mb-2">Notification</div>
            <div className="text-blue-700 font-semibold mb-2">{selectedNotification.subject}</div>
            <div className="mb-2 text-gray-800 whitespace-pre-line">{selectedNotification.message}</div>
            {selectedNotification.imageUrl && (
              <img
                src={
                  selectedNotification.imageUrl.startsWith('http')
                    ? selectedNotification.imageUrl
                    : `http://localhost:5000${selectedNotification.imageUrl}`
                }
                alt="Notification"
                className="w-full max-h-60 object-contain rounded mb-2"
              />
            )}
            <div className="text-xs text-gray-400">{new Date(selectedNotification.createdAt || selectedNotification.timestamp).toLocaleString()}</div>
          </div>
        </div>
      )}
  </div>
);
};

export default StudentDashboard; 