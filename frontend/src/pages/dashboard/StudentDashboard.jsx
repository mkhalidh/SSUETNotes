import React, { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, NavLink, Routes, Route, useLocation } from 'react-router-dom';
import axios from 'axios';
import { logout } from '../../redux/slices/authSlice';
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
import Notes from '../../components/student/Notes/Notes';
import Videos from '../../components/student/Videos/Videos';
import VideoDetails from '../../components/student/Videos/VideoDetails';
import SavedContent from '../../components/student/SavedContent';
import ProfileSection from '../../components/student/ProfileSection';
import SubscriptionStatus from '../../components/student/subscriptions/SubscriptionStatus';
import { io } from 'socket.io-client';
import FeedbackForm from '../../components/student/Feedback/FeedbackForm';
import FeedbackHistory from '../../components/student/Feedback/FeedbackHistory';
import NotePreview from '../../components/student/Notes/NotePreview';
import PaymentProofForm from '../../components/student/Payment/PaymentProofForm';
import PaymentStatus from '../../components/student/Payment/PaymentStatus';
import AuthDebug from '../../components/student/AuthDebug';
import StudentTopBar from '../../components/layout/student/StudentTopBar';
import StudentSidebar from '../../components/layout/student/StudentSidebar';
import NotificationsDropdown from '../../components/layout/student/NotificationsDropdown';
import NotificationModal from '../../components/layout/student/NotificationModal';
import DashboardOverview from '../../components/layout/student/DashboardOverview';
import PaymentSection from '../../components/layout/student/PaymentSection';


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
      <StudentTopBar
        user={user}
        unreadCount={unreadCount}
        onNotifClick={() => setShowNotifDropdown((v) => !v)}
        onLogout={handleLogout}
        showNotifDropdown={showNotifDropdown}
        notifDropdownRef={notifDropdownRef}
        notifDropdownLoading={notifDropdownLoading}
        recentNotifications={recentNotifications}
        currentUserId={currentUserId}
        handleMarkAsRead={handleMarkAsRead}
        setSelectedNotification={setSelectedNotification}
      />

      <div className="flex flex-1">
        {/* Sidebar */}
        <StudentSidebar />
        {/* Main Content */}
        <main className="flex-1 p-10">
          <Routes>
            <Route path="" element={<DashboardOverview stats={stats} loading={loading} error={error} featuredNotes={featuredNotes} recentContent={recentContent} />} />
            <Route path="notes" element={<Notes token={token} />} />
            <Route path="notes/:id" element={<NotePreview token={token} />} />
            <Route path="videos" element={<Videos token={token} />} />
            <Route path="saved" element={<SavedContent token={token} />} />
            <Route path="profile" element={<ProfileSection token={token} />} />
            <Route path="payment" element={<PaymentSection />} />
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

      {/* Notifications Dropdown */}
      {/* (Removed from here, now handled inside StudentTopBar) */}

      {/* Notification Modal */}
      <NotificationModal
        notification={selectedNotification}
        onClose={handleCloseModal}
      />
    </div>
  );
};

export default StudentDashboard; 