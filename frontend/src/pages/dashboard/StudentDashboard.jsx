import React, { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, Routes, Route, useLocation } from 'react-router-dom';
import axios from 'axios';
import { logout } from '../../redux/slices/authSlice';
import { Helmet } from 'react-helmet';
import { ArrowLeftOnRectangleIcon } from '@heroicons/react/24/outline';
import { StarIcon } from '@heroicons/react/24/outline';
import Notes from '../../components/student/Notes/Notes';
import Videos from '../../components/student/Videos/Videos';
import VideoDetails from '../../components/student/Videos/VideoDetails';
import SavedContent from '../../components/student/SavedContent';
import ProfileSection from '../../components/student/ProfileSection';
import FeedbackForm from '../../components/student/Feedback/FeedbackForm';
import FeedbackHistory from '../../components/student/Feedback/FeedbackHistory';
import NotePreview from '../../components/student/Notes/NotePreview';
import { io } from 'socket.io-client';
import StudentTopBar from '../../components/layout/student/StudentTopBar';
import StudentSidebar from '../../components/layout/student/StudentSidebar';
import NotificationModal from '../../components/layout/student/NotificationModal';
import DashboardOverview from '../../components/layout/student/DashboardOverview';
import PaymentSection from '../../components/layout/student/PaymentSection';
import StudentSectionHeader from '../../components/layout/student/StudentSectionHeader';
import { ThemeProvider, useTheme } from '../../context/ThemeContext';

const StudentDashboardContent = () => {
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
  const { theme } = useTheme();

  useEffect(() => {
    document.documentElement.classList.add('student-dashboard-font');
    document.documentElement.setAttribute('data-theme', theme);
    return () => {
      document.documentElement.classList.remove('student-dashboard-font');
      document.documentElement.removeAttribute('data-theme');
    };
  }, [theme]);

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
      <div className="student-dashboard min-h-screen flex items-center justify-center p-6 font-sans" data-theme={theme} style={{ backgroundColor: 'var(--sd-page-bg)' }}>
        <div className="sd-app-shell dark-card p-10 flex flex-col items-center max-w-md w-full">
          <h2 className="text-2xl font-bold text-[var(--sd-text-primary)] mb-4">Please wait for admin verification</h2>
          <p className="text-[var(--sd-text-secondary)] mb-6 text-center">
            Your account is pending verification by the admin. You will be notified once approved.
          </p>
          <button
            className="flex items-center gap-2 px-5 py-2.5 rounded-2xl text-base font-medium text-red-500 border border-red-200 hover:bg-red-50 transition-colors"
            onClick={handleLogout}
          >
            <ArrowLeftOnRectangleIcon className="w-5 h-5" />
            Logout
          </button>
        </div>
      </div>
    );
  }

  useEffect(() => {
    if (location.pathname === '/student' || location.pathname === '/student/') {
      setLoading(true);
      setError(null);
      Promise.all([
        axios.get('/api/teacher-content/filter?status=approved&limit=5', { headers: { Authorization: `Bearer ${token}` } }),
        axios.get('/api/notifications/unread/count', { headers: { Authorization: `Bearer ${token}` } }),
        axios.get('/api/users/saved/count', { headers: { Authorization: `Bearer ${token}` } }),
      ])
        .then(([contentRes, notifRes, savedCountRes]) => {
          const contentData = contentRes.data.data || [];
          const notesCount = contentData.filter((item) => item.fileType && item.fileType.includes('note')).length;
          const videosCount = contentData.filter((item) => item.fileType && item.fileType.includes('video')).length;
          const savedNotes = savedCountRes.data.savedNotes || 0;
          const savedVideos = savedCountRes.data.savedVideos || 0;
          setRecentContent(contentData);
          setStats({ notes: notesCount, videos: videosCount, saved: savedNotes + savedVideos });
          setUnreadCount(notifRes.data.data.count || 0);
        })
        .catch((err) => setError(err.response?.data?.message || 'Failed to load dashboard data'))
        .finally(() => setLoading(false));
    }
  }, [token, location.pathname]);

  useEffect(() => {
    axios
      .get('/api/featured-notes/active', { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => setFeaturedNotes(res.data.data || []))
      .catch(() => setFeaturedNotes([]));
  }, [token]);

  useEffect(() => {
    if (!user?._id || !user?.role) return;
    const socket = io('http://localhost:5000', { transports: ['websocket', 'polling'] });
    socket.on('connect', () => {
      socket.emit('register', user._id);
      socket.emit('register', user.role);
    });
    socket.on('new-notification', (notification) => {
      setRecentNotifications((prev) => [notification, ...prev]);
      setUnreadCount((prev) => prev + 1);
    });
    return () => socket.disconnect();
  }, [user?._id, user?.role]);

  useEffect(() => {
    if (location.pathname === '/student' || location.pathname === '/student/') {
      setNotifDropdownLoading(true);
      axios
        .get('/api/notifications', { headers: { Authorization: `Bearer ${token}` } })
        .then((res) => setRecentNotifications(res.data.data || []))
        .catch(() => setRecentNotifications([]))
        .finally(() => setNotifDropdownLoading(false));
      axios
        .get('/api/notifications/unread/count', { headers: { Authorization: `Bearer ${token}` } })
        .then((res) => setUnreadCount(res.data.data.count || 0))
        .catch(() => setUnreadCount(0));
    }
  }, [location.pathname, token]);

  useEffect(() => {
    if (selectedNotification && (!selectedNotification.readBy || !selectedNotification.readBy.includes(currentUserId))) {
      handleMarkAsRead(selectedNotification._id);
    }
  }, [selectedNotification]);

  const handleMarkAsRead = async (id) => {
    try {
      await axios.put(`/api/notifications/${id}/read`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setRecentNotifications((prev) =>
        prev.map((n) =>
          n._id === id ? { ...n, readBy: [...(n.readBy || []), currentUserId] } : n
        )
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch {
      // silent
    }
  };

  return (
    <div
      className="student-dashboard min-h-screen flex items-start justify-center p-6 font-sans"
      data-theme={theme}
      style={{ fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif", backgroundColor: 'var(--sd-page-bg)' }}
    >
      <Helmet>
        <title>Student Dashboard | SSUET Notes Platform</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <div className="sd-app-shell flex w-full max-w-[1600px]">
        <StudentSidebar onLogout={handleLogout} />

        <div className="flex-1 flex flex-col min-w-0">
          <StudentTopBar
            user={user}
            unreadCount={unreadCount}
            onNotifClick={() => setShowNotifDropdown((v) => !v)}
            showNotifDropdown={showNotifDropdown}
            notifDropdownRef={notifDropdownRef}
            notifDropdownLoading={notifDropdownLoading}
            recentNotifications={recentNotifications}
            currentUserId={currentUserId}
            handleMarkAsRead={handleMarkAsRead}
            setSelectedNotification={setSelectedNotification}
          />

          <main className="flex-1 p-6 lg:p-8 overflow-y-auto bg-[var(--sd-bg)]">
          <Routes>
            <Route
              path=""
              element={
                <DashboardOverview
                  stats={stats}
                  loading={loading}
                  error={error}
                  featuredNotes={featuredNotes}
                  recentContent={recentContent}
                />
              }
            />
            <Route path="notes" element={<Notes token={token} />} />
            <Route path="notes/:id" element={<NotePreview token={token} />} />
            <Route path="videos" element={<Videos token={token} />} />
            <Route path="saved" element={<SavedContent token={token} />} />
            <Route path="profile" element={<ProfileSection token={token} />} />
            <Route path="payment" element={<PaymentSection />} />
            <Route
              path="feedback"
              element={
                <section>
                  <StudentSectionHeader
                    title="Feedback"
                    subtitle="Share your thoughts or view past submissions"
                    icon={StarIcon}
                  />
                  <div className="flex flex-wrap gap-3 mb-8">
                    <button
                      className={`px-6 py-2.5 rounded-full font-semibold text-sm transition-all duration-200 ${
                        feedbackTab === 'form' ? 'sd-btn-primary' : 'sd-btn-secondary'
                      }`}
                      onClick={() => setFeedbackTab('form')}
                    >
                      Submit Feedback
                    </button>
                    <button
                      className={`px-6 py-2.5 rounded-full font-semibold text-sm transition-all duration-200 ${
                        feedbackTab === 'history' ? 'sd-btn-primary' : 'sd-btn-secondary'
                      }`}
                      onClick={() => setFeedbackTab('history')}
                    >
                      Feedback History
                    </button>
                  </div>
                  {feedbackTab === 'form' ? <FeedbackForm /> : <FeedbackHistory />}
                </section>
              }
            />
            <Route path="video/:id" element={<VideoDetails />} />
          </Routes>
          </main>
        </div>
      </div>

      <NotificationModal notification={selectedNotification} onClose={() => setSelectedNotification(null)} />
    </div>
  );
};

const StudentDashboard = () => (
  <ThemeProvider>
    <StudentDashboardContent />
  </ThemeProvider>
);

export default StudentDashboard;
