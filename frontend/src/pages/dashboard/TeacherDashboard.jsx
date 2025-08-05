import React, { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { logout } from '../../redux/slices/authSlice';
import { Helmet } from 'react-helmet';
import ContentManagement from '../../components/teacher/content/ContentManagement';
import UploadContent from '../../components/teacher/content/UploadContent';
import ProfileManagement from '../../components/teacher/ProfileManagement';
import {
  ChartBarIcon,
  DocumentTextIcon,
  CloudArrowUpIcon,
  UserIcon,
  BellIcon,
  ArrowLeftOnRectangleIcon,
  EyeIcon,
  ArrowDownTrayIcon,
  TrashIcon,
  PencilIcon
} from '@heroicons/react/24/outline';
import { io } from 'socket.io-client';
import TeacherTopBar from '../../components/layout/teacher/TeacherTopBar';
import NotificationModal from '../../components/layout/student/NotificationModal';
import TeacherSidebar from '../../components/layout/teacher/TeacherSidebar';
import TeacherDashboardOverview from '../../components/layout/teacher/TeacherDashboardOverview';

const sections = [
  { key: 'dashboard', label: 'Dashboard Overview', icon: <ChartBarIcon className="w-5 h-5 mr-2" /> },
  { key: 'content', label: 'My Content', icon: <DocumentTextIcon className="w-5 h-5 mr-2" /> },
  { key: 'upload', label: 'Upload Content', icon: <CloudArrowUpIcon className="w-5 h-5 mr-2" /> },
  { key: 'profile', label: 'My Profile', icon: <UserIcon className="w-5 h-5 mr-2" /> },
];

const TeacherDashboard = () => {
  const [activeSection, setActiveSection] = useState('dashboard');
  const [stats, setStats] = useState(null);
  const [recentContent, setRecentContent] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const { user, token } = useSelector((state) => state.auth);
  const currentUserId = user?._id;
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [notifDropdownLoading, setNotifDropdownLoading] = useState(false);
  const [recentNotifications, setRecentNotifications] = useState([]);
  const [selectedNotification, setSelectedNotification] = useState(null);
  const notifDropdownRef = useRef();

  // Handle click outside dropdown to close
  useEffect(() => {
    function handleClickOutside(event) {
      if (notifDropdownRef.current && !notifDropdownRef.current.contains(event.target)) {
        setShowNotifDropdown(false);
      }
    }
    if (showNotifDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    } else {
      document.removeEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showNotifDropdown]);

  // Fetch recent notifications when dropdown opens (do NOT mark all as read)
  useEffect(() => {
    if (showNotifDropdown) {
      setNotifDropdownLoading(true);
      axios.get('/api/notifications', {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(res => setRecentNotifications(res.data.data || []))
        .catch(() => setRecentNotifications([]))
        .finally(() => setNotifDropdownLoading(false));
    }
  }, [showNotifDropdown, token]);

  // Fetch unread count whenever dropdown closes or notifications change
  useEffect(() => {
    if (!showNotifDropdown) {
      axios.get('/api/notifications/unread/count', {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(res => setUnreadCount(res.data.data.count || 0))
        .catch(() => setUnreadCount(0));
    }
  }, [showNotifDropdown, recentNotifications, token]);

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

  // Fetch dashboard data
  useEffect(() => {
    if (activeSection === 'dashboard') {
      setLoading(true);
      setError(null);
      Promise.all([
        axios.get('/api/teacher-content/teacher?limit=5', { headers: { Authorization: `Bearer ${token}` } }),
        axios.get('/api/notifications/unread/count', { headers: { Authorization: `Bearer ${token}` } })
      ])
        .then(([contentRes, notifRes]) => {
          const contentData = contentRes.data.data || [];
          setRecentContent(contentData);
          setStats({
            totalContent: contentData.length,
            contentViews: contentData.reduce((sum, item) => sum + (item.viewCount || 0), 0),
            studentInteractions: contentData.reduce((sum, item) => sum + (item.downloadCount || 0), 0),
          });
          setUnreadCount(notifRes.data.data.count || 0);
        })
        .catch((err) => setError(err.response?.data?.message || 'Failed to load dashboard data'))
        .finally(() => setLoading(false));
    }
  }, [activeSection, token]);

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

  // Logout handler
  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  // Modal close handler
  const handleCloseModal = () => setSelectedNotification(null);

  return (
    <div className="min-h-screen flex flex-col bg-[#f5f6fa] font-sans">
      <Helmet>
        <title>Teacher Dashboard | SSUET Notes Platform</title>
        <meta name="description" content="Teacher dashboard for SSUET Notes - manage your content, upload materials, track student interactions, and monitor your teaching impact. Educational platform for teachers." />
        <meta name="keywords" content="teacher dashboard, SSUET, notes, educational platform, content management, upload content, student interactions, teaching resources, Pakistan, study materials" />
        <meta property="og:title" content="Teacher Dashboard | SSUET Notes Platform" />
        <meta property="og:description" content="Manage your educational content, track student interactions, and upload teaching materials on SSUET Notes platform." />
        <meta property="og:type" content="website" />
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      {/* Top Bar */}
      <TeacherTopBar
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
        <TeacherSidebar
          sections={sections}
          activeSection={activeSection}
          setActiveSection={setActiveSection}
        />
        {/* Main Content */}
        <main className="flex-1 p-10">
          {/* Section Content */}
          {activeSection === 'dashboard' && (
            <TeacherDashboardOverview
              stats={stats}
              loading={loading}
              error={error}
              recentContent={recentContent}
            />
          )}
          {activeSection === 'content' && (
            <section>
              <h2 className="text-2xl font-bold mb-6">My Content</h2>
              <ContentManagement token={token} />
            </section>
          )}
          {activeSection === 'upload' && (
            <section>
              <h2 className="text-2xl font-bold mb-6">Upload Content</h2>
              <UploadContent token={token} />
            </section>
          )}
          {activeSection === 'profile' && (
            <section>
              <h2 className="text-2xl font-bold mb-6">My Profile</h2>
              <ProfileManagement token={token} />
            </section>
          )}
        </main>
      </div>

      {/* Notification Modal */}
      <NotificationModal
        notification={selectedNotification}
        onClose={handleCloseModal}
      />
    </div>
  );
};

export default TeacherDashboard; 