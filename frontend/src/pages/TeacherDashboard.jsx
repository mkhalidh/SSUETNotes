import React, { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { logout } from '../redux/slices/authSlice';
import { Helmet } from 'react-helmet';
import ContentManagement from '../components/teacher/ContentManagement';
import UploadContent from '../components/teacher/UploadContent';
import ProfileManagement from '../components/teacher/ProfileManagement';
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
      <header className="flex items-center justify-between px-8 py-4 bg-[#198754] shadow text-white sticky top-0 z-20">
        <div className="flex items-center gap-4">
          <span className="text-2xl font-bold tracking-tight">Welcome, {user?.name || 'Teacher'}</span>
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
          <button
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-lg font-medium text-red-600 bg-white hover:bg-red-50 transition-colors"
            onClick={handleLogout}
            title="Logout"
          >
            <ArrowLeftOnRectangleIcon className="w-5 h-5" />
            <span className="hidden sm:inline text-red-600">Logout</span>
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
                        <div className="font-bold text-sm mb-1">Notification</div>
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
        </div>
      </header>

      <div className="flex flex-1">
        {/* Sidebar */}
        <aside className="w-72 bg-white shadow-lg rounded-r-3xl flex flex-col py-8 px-6 min-h-full">
          <div className="flex items-center gap-3 mb-10">
            <span className="bg-[#198754] p-2 rounded-xl">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
              </svg>
            </span>
            <span className="text-xl font-bold text-[#198754]">Teacher Portal</span>
          </div>
          <nav className="flex flex-col gap-2">
            {sections.map((section) => (
              <button
                key={section.key}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-lg font-medium transition-all ${activeSection === section.key ? 'bg-[#e8f5e8] text-[#198754]' : 'text-gray-700 hover:bg-[#f0f0f7]'}`}
                onClick={() => setActiveSection(section.key)}
              >
                {section.icon}
                {section.label}
              </button>
            ))}
            {/* Logout button removed from sidebar */}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-10">
          {/* Section Content */}
          {activeSection === 'dashboard' && (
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
                    <div className="bg-gradient-to-tr from-[#198754] to-[#20c997] rounded-2xl shadow-lg p-6 flex flex-col justify-between items-center h-48">
                      <div className="flex flex-col items-center justify-center flex-1">
                        <DocumentTextIcon className="w-12 h-12 text-white bg-[#20c997] rounded-full p-2 mb-2" />
                        <span className="text-white text-lg font-semibold text-center">Total Content</span>
                      </div>
                      <div className="text-6xl font-extrabold text-white text-center">{stats.totalContent}</div>
                    </div>
                    <div className="bg-gradient-to-tr from-[#0d6efd] to-[#6f42c1] rounded-2xl shadow-lg p-6 flex flex-col justify-between items-center h-48">
                      <div className="flex flex-col items-center justify-center flex-1">
                        <EyeIcon className="w-12 h-12 text-white bg-[#6f42c1] rounded-full p-2 mb-2" />
                        <span className="text-white text-lg font-semibold text-center">Content Views</span>
                      </div>
                      <div className="text-6xl font-extrabold text-white text-center">{stats.contentViews}</div>
                    </div>
                    <div className="bg-gradient-to-tr from-[#fd7e14] to-[#e83e8c] rounded-2xl shadow-lg p-6 flex flex-col justify-between items-center h-48">
                      <div className="flex flex-col items-center justify-center flex-1">
                        <ArrowDownTrayIcon className="w-12 h-12 text-white bg-[#e83e8c] rounded-full p-2 mb-2" />
                        <span className="text-white text-lg font-semibold text-center">Student Interactions</span>
                      </div>
                      <div className="text-6xl font-extrabold text-white text-center">{stats.studentInteractions}</div>
                    </div>
                  </div>

                  {/* Recent Activity */}
                  <div className="bg-white rounded-2xl shadow-lg p-6">
                    <h3 className="font-semibold mb-4 text-gray-800">Recent Activity</h3>
                    {recentContent.length === 0 ? (
                      <div className="text-gray-500 text-center">No recent activity</div>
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
                                <DocumentTextIcon className="w-8 h-8 text-green-500" />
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
      {selectedNotification && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40" onClick={handleCloseModal}>
          <div className="bg-white rounded shadow-lg max-w-md w-full p-6 relative" onClick={e => e.stopPropagation()}>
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
            <div className="text-xs text-gray-400 mb-1">{new Date(selectedNotification.createdAt || selectedNotification.timestamp).toLocaleString()}</div>
            {selectedNotification.createdBy && selectedNotification.createdBy.email && (
              <div className="text-xs text-gray-500">From: {selectedNotification.createdBy.email}</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherDashboard; 