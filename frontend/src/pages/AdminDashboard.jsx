import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { logout } from '../redux/slices/authSlice';
import UserManagement from '../components/admin/UserManagement';
import ContentManagement from '../components/admin/ContentManagement';
import UniversityManagement from '../components/admin/UniversityManagement';
import NotificationSender from '../components/admin/NotificationSender';
import NotificationList from '../components/admin/NotificationList';
import {
  BellIcon,
  UserGroupIcon,
  DocumentTextIcon,
  AcademicCapIcon,
  BuildingLibraryIcon,
  ChartBarIcon,
  ArrowLeftOnRectangleIcon,
  StarIcon
} from '@heroicons/react/24/outline';
import { useRef } from 'react';
import { Fragment } from 'react';
import TeacherVerification from '../components/admin/TeacherVerification';
import { Helmet } from 'react-helmet';
import FeaturedNotes from '../components/admin/FeaturedNotes';
import { io } from 'socket.io-client';
import FeedbackAnalytics from '../components/admin/FeedbackAnalytics';
import FeedbackManager from '../components/admin/FeedbackManager';
import PaymentRequestManager from '../components/admin/PaymentRequestManager';

const sections = [
  { key: 'dashboard', label: 'Dashboard Overview', icon: <ChartBarIcon className="w-5 h-5 mr-2" /> },
  { key: 'users', label: 'User Management', icon: <UserGroupIcon className="w-5 h-5 mr-2" /> },
  { key: 'content', label: 'Content Management', icon: <DocumentTextIcon className="w-5 h-5 mr-2" /> },
  { key: 'teachers', label: 'Teacher Verification', icon: <AcademicCapIcon className="w-5 h-5 mr-2" /> },
  { key: 'payments', label: 'Payment Verification', icon: <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg> },
  { key: 'notifications', label: 'Notifications', icon: <BellIcon className="w-5 h-5 mr-2" /> },
  { key: 'universities', label: 'Universities', icon: <BuildingLibraryIcon className="w-5 h-5 mr-2" /> },
  { key: 'featured', label: 'Featured Notes', icon: <StarIcon className="w-5 h-5 mr-2" /> },
  { key: 'feedback', label: 'Feedback', icon: <DocumentTextIcon className="w-5 h-5 mr-2" /> },
];

const tutorialSteps = [
  {
    title: 'Welcome to the Admin Dashboard!',
    content: 'Here you can manage users, content, notifications, and more. Use the sidebar to navigate between sections.'
  },
  {
    title: 'Dashboard Overview',
    content: 'See key stats and recent activity at a glance. Click on cards or sections for more details.'
  },
  {
    title: 'User & Content Management',
    content: 'Manage users, approve teachers, and review uploaded content. Use the navigation to access these features.'
  },
  {
    title: 'Notifications',
    content: 'Send and review notifications to users. Track who has read each notification.'
  },
  {
    title: 'Get Started!',
    content: 'You are ready to use the admin dashboard. You can revisit this tutorial from your profile/settings at any time.'
  }
];

const AdminDashboard = () => {
  const [activeSection, setActiveSection] = useState('dashboard');
  const [stats, setStats] = useState(null);
  const [recentUsers, setRecentUsers] = useState([]);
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
  const notifDropdownRef = useRef();
  const [selectedNotification, setSelectedNotification] = useState(null);
  const [tutorialStep, setTutorialStep] = useState(0);
  const [showTutorial, setShowTutorial] = useState(user?.showTutorial);
  const [activeUsersToday, setActiveUsersToday] = useState([]);
  const [activeUsersTodayCount, setActiveUsersTodayCount] = useState(0);
  const [showActiveUsersModal, setShowActiveUsersModal] = useState(false);
  const [activeUsersRole, setActiveUsersRole] = useState('all');
  const [activeUsersPage, setActiveUsersPage] = useState(1);
  const [activeUsersTotalPages, setActiveUsersTotalPages] = useState(1);
  const [activeUsersLimit] = useState(5);
  const [showPendingModal, setShowPendingModal] = useState(false);
  const [pendingTeachers, setPendingTeachers] = useState([]);
  const [pendingStudents, setPendingStudents] = useState([]);
  const [pendingLoading, setPendingLoading] = useState(false);
  const [feedbackTab, setFeedbackTab] = useState('manager');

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
      axios.get('/api/notifications/history?limit=10', {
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

  // Fetch dashboard stats, recent users, recent content, and unread notifications
  useEffect(() => {
    if (activeSection === 'dashboard') {
      setLoading(true);
      setError(null);
      Promise.all([
        axios.get('/api/dashboard/overview', { headers: { Authorization: `Bearer ${token}` } }),
        axios.get('/api/users?limit=5&sort=-createdAt', { headers: { Authorization: `Bearer ${token}` } }),
        axios.get('/api/teacher-content/filter?sort=-createdAt&limit=5', { headers: { Authorization: `Bearer ${token}` } }),
        axios.get('/api/notifications/unread/count', { headers: { Authorization: `Bearer ${token}` } }),
        axios.get('/api/users/active-today', {
          headers: { Authorization: `Bearer ${token}` }
        })
      ])
        .then(([statsRes, usersRes, contentRes, notifRes, activeUsersRes]) => {
          setStats(statsRes.data.data);
          setRecentUsers(usersRes.data.data || []);
          setRecentContent(contentRes.data.data || []);
          setUnreadCount(notifRes.data.data.count || 0);
          setActiveUsersToday(activeUsersRes.data.users || []);
          setActiveUsersTodayCount(activeUsersRes.data.count || 0);
        })
        .catch((err) => setError(err.response?.data?.message || 'Failed to load dashboard data'))
        .finally(() => setLoading(false));
    }
  }, [activeSection, token]);

  // Debug: log unreadCount
  console.log('Unread count:', unreadCount);

  // Logout handler
  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  // Modal close handler
  const handleCloseModal = () => setSelectedNotification(null);

  const handleCloseTutorial = async () => {
    setShowTutorial(false);
    // Call backend to update flag (example endpoint, adjust as needed)
    try {
      await axios.put(`/api/users/${user._id}/tutorial`, { showTutorial: false }, { headers: { Authorization: `Bearer ${token}` } });
    } catch (err) {}
  };

  useEffect(() => {
    if (activeSection === 'dashboard' && showActiveUsersModal) {
      let url = `/api/users/active-today?page=${activeUsersPage}&limit=${activeUsersLimit}`;
      if (activeUsersRole !== 'all') {
        url += `&role=${activeUsersRole}`;
      }
      axios.get(url, {
        headers: { Authorization: `Bearer ${token}` }
      })
      .then(res => {
        setActiveUsersToday(res.data.users || []);
        setActiveUsersTodayCount(res.data.total || 0);
        setActiveUsersTotalPages(res.data.totalPages || 1);
      })
      .catch(() => {
        setActiveUsersToday([]);
        setActiveUsersTodayCount(0);
        setActiveUsersTotalPages(1);
      });
    }
  }, [activeSection, token, showActiveUsersModal, activeUsersRole, activeUsersPage, activeUsersLimit]);

  useEffect(() => {
    setActiveUsersPage(1);
  }, [activeUsersRole, showActiveUsersModal]);

  // Fetch pending verifications when modal opens
  useEffect(() => {
    if (showPendingModal) {
      setPendingLoading(true);
      Promise.all([
        axios.get('/api/users/teachers/pending', { headers: { Authorization: `Bearer ${token}` } }),
        axios.get('/api/users/students/pending', { headers: { Authorization: `Bearer ${token}` } })
      ])
        .then(([teachersRes, studentsRes]) => {
          setPendingTeachers(teachersRes.data.data || []);
          setPendingStudents(studentsRes.data.data || []);
        })
        .catch(() => {
          setPendingTeachers([]);
          setPendingStudents([]);
        })
        .finally(() => setPendingLoading(false));
    }
  }, [showPendingModal, token]);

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

  return (
    <div className="min-h-screen flex flex-col bg-[#f5f6fa] font-sans">
      <Helmet>
        <title>Admin Dashboard | SSUET Notes Platform</title>
        <meta name="description" content="Admin panel for SSUET Notes - manage users, content, universities, notifications, and more. Secure educational platform administration." />
        <meta name="keywords" content="admin, dashboard, SSUET, notes, educational platform, university notes, content management, user management, notifications, Pakistan, study resources" />
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      {/* Top Bar */}
      <header className="flex items-center justify-between px-8 py-4 bg-[#6c63ff] shadow text-white sticky top-0 z-20">
        <div className="flex items-center gap-4">
          <span className="text-2xl font-bold tracking-tight">Welcome, {user?.name || 'Admin'}</span>
        </div>
      </header>
      <div className="flex flex-1">
      {/* Sidebar */}
        <aside className="w-72 bg-white shadow-lg rounded-r-3xl flex flex-col py-8 px-6 min-h-full">
          <div className="flex items-center gap-3 mb-10">
            <span className="bg-[#6c63ff] p-2 rounded-xl">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2a4 4 0 018 0v2M5 10V6a4 4 0 014-4h6a4 4 0 014 4v4M5 10v10a2 2 0 002 2h10a2 2 0 002-2V10M5 10h14" /></svg>
            </span>
            <span className="text-xl font-bold text-[#6c63ff]">SSUET Notes Admin</span>
          </div>
          <nav className="flex flex-col gap-2">
          {sections.map((section) => (
            <button
              key={section.key}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-lg font-medium transition-all ${activeSection === section.key ? 'bg-[#ecebfc] text-[#6c63ff]' : 'text-gray-700 hover:bg-[#f0f0f7]'}`}
              onClick={() => setActiveSection(section.key)}
            >
                {section.icon}
                {section.label}
            </button>
          ))}
            <button className="flex items-center gap-3 px-4 py-3 rounded-lg text-lg font-medium text-red-600 hover:bg-red-50 mt-8" onClick={handleLogout}>
              <ArrowLeftOnRectangleIcon className="w-5 h-5" /> Logout
          </button>
        </nav>
      </aside>
      {/* Main Content */}
        <main className="flex-1 p-10">
        {/* Section Content */}
        {activeSection === 'dashboard' && (
          <section>
              <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-8">
                <h2 className="text-3xl font-bold text-gray-800 mb-4 md:mb-0">Dashboard</h2>
                <div className="relative">
              <button
                className="relative"
                onClick={() => setShowNotifDropdown((v) => !v)}
                title="View Notifications"
              >
                    <BellIcon className="w-7 h-7 text-[#6c63ff]" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full px-1.5 border border-white">
                    {unreadCount}
                  </span>
                )}
              </button>
              {showNotifDropdown && (
                <div ref={notifDropdownRef} className="absolute right-0 mt-2 w-96 bg-white rounded shadow-lg z-50 border">
                  <div className="p-3 border-b font-semibold">Notifications</div>
                  <div className="max-h-96 overflow-y-auto">
                    {notifDropdownLoading ? (
                      <div className="p-4 text-center text-gray-500">Loading...</div>
                    ) : recentNotifications.length === 0 ? (
                      <div className="p-4 text-center text-gray-500">No notifications.</div>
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
              </div>
            {loading ? (
              <div>Loading dashboard data...</div>
            ) : error ? (
              <div className="text-red-600">{error}</div>
            ) : stats ? (
              <>
                  {/* Dashboard Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-4">
                    <div className="bg-gradient-to-tr from-[#6c63ff] to-[#5ad1e6] rounded-2xl shadow-lg p-6 flex flex-col justify-between items-center h-48">
                      <div className="flex flex-col items-center justify-center flex-1">
                        <UserGroupIcon className="w-12 h-12 text-white bg-[#5ad1e6] rounded-full p-2 mb-2" />
                        <span className="text-white text-lg font-semibold text-center">Total Users</span>
                      </div>
                      <div className="text-6xl font-extrabold text-white text-center">{stats.totalUsers ?? 0}</div>
                    </div>
                    <div className="bg-gradient-to-tr from-[#ffb347] to-[#ffcc80] rounded-2xl shadow-lg p-6 flex flex-col justify-between items-center h-48">
                      <div className="flex flex-col items-center justify-center flex-1">
                        <DocumentTextIcon className="w-12 h-12 text-white bg-[#ffb347] rounded-full p-2 mb-2" />
                        <span className="text-white text-lg font-semibold text-center">Content Items</span>
                      </div>
                      <div className="text-6xl font-extrabold text-white text-center">{stats.approvedContent ?? (recentContent.filter(c => c.status === 'approved').length)}</div>
                    </div>
                    <div className="bg-gradient-to-tr from-[#ff5e62] to-[#ff9966] rounded-2xl shadow-lg p-6 flex flex-col justify-between items-center h-48">
                      <div className="flex flex-col items-center justify-center flex-1 w-full">
                        <AcademicCapIcon className="w-12 h-12 text-white bg-[#ff5e62] rounded-full p-2 mb-2" />
                        <span className="text-white text-lg font-semibold text-center mb-2">Pending Approvals</span>
                        <div className="text-6xl font-extrabold text-white text-center mb-2">{(stats.pendingTeacherVerifications ?? 0) + (stats.pendingStudentVerifications ?? 0)}</div>
                        <button
                          className="-mt-2 px-2 py-1 bg-white text-[#ff5e62] rounded-lg font-bold shadow hover:bg-[#ffe3e3] hover:text-[#d7263d] transition-all focus:outline-none"
                          onClick={() => setShowPendingModal(true)}
                        >
                          <span className='text-sm'>
                          View Details
                          </span>
                        </button>
                      </div>
                    </div>
                    <div className="bg-gradient-to-tr from-[#8b5cf6] to-[#a78bfa] rounded-2xl shadow-lg p-6 flex flex-col justify-between items-center h-48">
                      <div className="flex flex-col items-center justify-center flex-1 w-full">
                        <svg className="w-12 h-12 text-white bg-[#a78bfa] rounded-full p-2 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                        </svg>
                        <span className="text-white text-lg font-semibold text-center mb-2">Payment Requests</span>
                        <div className="text-6xl font-extrabold text-white text-center mb-2">{stats.pendingPaymentRequests ?? 0}</div>
                        <button
                          className="-mt-2 px-2 py-1 bg-white text-[#8b5cf6] rounded-lg font-bold shadow hover:bg-[#f3f4f6] hover:text-[#7c3aed] transition-all focus:outline-none"
                          onClick={() => setActiveSection('payments')}
                        >
                          <span className='text-sm'>
                          Review
                          </span>
                        </button>
                      </div>
                    </div>
                    <div className="bg-gradient-to-tr from-[#43e97b] to-[#38f9d7] rounded-2xl shadow-lg p-6 flex flex-col justify-between items-center h-48">
                      <div className="flex flex-col items-center justify-center flex-1">
                        <BellIcon className="w-12 h-12 text-white bg-[#43e97b] rounded-full p-2 mb-2" />
                        <span className="text-white text-lg font-semibold text-center">Unread Notifs</span>
                      </div>
                      <div className="text-6xl font-extrabold text-white text-center">{unreadCount}</div>
                    </div>
                  </div>
                  {/* Second row: Active Users Today and Featured Notes */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
                    <div className="bg-gradient-to-tr from-[#00c6ff] to-[#0072ff] rounded-2xl shadow-lg p-6 flex flex-col justify-between items-center h-48">
                      <div className="flex flex-col items-center justify-center flex-1">
                        <UserGroupIcon className="w-12 h-12 text-white bg-[#0072ff] rounded-full p-2 mb-2" />
                        <span className="text-white text-lg font-semibold text-center">Active Users Today</span>
                      </div>
                      <div className="text-6xl font-extrabold text-white text-center">{activeUsersTodayCount}</div>
                      <button
                        onClick={() => setShowActiveUsersModal(true)}
                        className="mt-4 px-5 py-2 bg-white text-[#0072ff] rounded-lg font-bold shadow hover:bg-[#ecebfc] hover:text-[#005bb5] transition-all focus:outline-none"
                      >
                        View Details
                      </button>
                    </div>
                    {/* Featured Notes Card */}
                    <div className="bg-gradient-to-tr from-yellow-400 to-yellow-500 rounded-2xl shadow-lg p-6 flex flex-col justify-between items-center h-48">
                      <div className="flex flex-col items-center justify-center flex-1">
                        <StarIcon className="w-12 h-12 text-white bg-yellow-400 rounded-full p-2 mb-2" />
                        <span className="text-white text-lg font-semibold text-center">Featured Notes</span>
                      </div>
                      <div className="text-6xl font-extrabold text-white text-center">{stats.featuredNotesCount ?? 0}</div>
                    </div>
                  </div>
                  {/* Insert Feedback Analytics below dashboard cards and above recent users/content */}
                  {/* <FeedbackAnalytics /> */}
                  {/* Recent Users & Content */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="bg-white rounded-2xl shadow-lg p-6">
                      <h3 className="font-semibold mb-2 text-gray-800">Recent Users</h3>
                    {recentUsers.length === 0 ? (
                      <div className="text-gray-500">No recent users.</div>
                    ) : (
                      <div className="max-h-64 overflow-y-auto pr-2 custom-scrollbar">
                        <ul className="divide-y">
                          {recentUsers.map((user) => (
                            <li key={user._id} className="py-2 flex flex-col">
                                <span className="font-medium text-gray-700">{user.name}</span>
                              <span className="text-sm text-gray-500">{user.email}</span>
                              <span className="text-xs text-gray-400">{new Date(user.createdAt).toLocaleDateString()}</span>
                            </li>
                          ))}
                        </ul>
                        {recentUsers.length >= 5 && (
                          <div className="text-xs text-gray-400 mt-2">Scroll for more</div>
                        )}
                      </div>
                    )}
                  </div>
                    <div className="bg-white rounded-2xl shadow-lg p-6">
                      <h3 className="font-semibold mb-2 text-gray-800">Recent Content</h3>
                    {recentContent.length === 0 ? (
                      <div className="text-gray-500">No recent content.</div>
                    ) : (
                      <div className="max-h-64 overflow-y-auto pr-2 custom-scrollbar">
                        <ul className="divide-y">
                          {recentContent.map((content) => (
                            <li key={content._id} className="py-2 flex flex-col">
                                <span className="font-medium text-gray-700">{content.title}</span>
                              <span className="text-sm text-gray-500">{content.fileType} • {content.status}</span>
                              <span className="text-xs text-gray-400">{new Date(content.createdAt).toLocaleDateString()}</span>
                            </li>
                          ))}
                        </ul>
                        {recentContent.length >= 5 && (
                          <div className="text-xs text-gray-400 mt-2">Scroll for more</div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </>
            ) : null}
          </section>
        )}
        {activeSection === 'feedback' && (
          <section>
            <div className="flex justify-center gap-4 mb-6 mt-4">
              <button
                className={`px-4 py-2 rounded-lg font-semibold border transition-colors duration-150 ${feedbackTab === 'manager' ? 'bg-[#6c63ff] text-white' : 'bg-white text-[#6c63ff] hover:bg-[#ecebfc]'}`}
                onClick={() => setFeedbackTab('manager')}
              >
                Feedback Management
              </button>
              <button
                className={`px-4 py-2 rounded-lg font-semibold border transition-colors duration-150 ${feedbackTab === 'analytics' ? 'bg-[#6c63ff] text-white' : 'bg-white text-[#6c63ff] hover:bg-[#ecebfc]'}`}
                onClick={() => setFeedbackTab('analytics')}
              >
                Feedback Analytics
              </button>
            </div>
            {feedbackTab === 'manager' ? <FeedbackManager /> : <FeedbackAnalytics />}
          </section>
        )}
        {activeSection === 'users' && (
          <section>
            <h2 className="text-2xl font-bold mb-6">User Management</h2>
            <UserManagement token={token} />
          </section>
        )}
        {activeSection === 'content' && (
          <section>
            <h2 className="text-2xl font-bold mb-6">Content Management</h2>
            <ContentManagement token={token} />
          </section>
        )}
        {activeSection === 'teachers' && (
          <section>
            <TeacherVerification />
          </section>
        )}
        {activeSection === 'notifications' && (
          <section>
            <h2 className="text-2xl font-bold mb-6">Notifications</h2>
            <NotificationSender />
         
          </section>
        )}
        {activeSection === 'universities' && (
          <section>
            <UniversityManagement />
          </section>
        )}
        {activeSection === 'payments' && (
          <section>
            <h2 className="text-2xl font-bold mb-6">Payment Verification</h2>
            <PaymentRequestManager />
          </section>
        )}
        {activeSection === 'featured' && (
          <section>
            <FeaturedNotes />
          </section>
        )}
        {activeSection === 'promos' && (
          null
        )}
      </main>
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
                    : 'http://localhost:5000' + selectedNotification.imageUrl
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
      {showTutorial && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40 font-sans p-2 sm:p-0" onClick={handleCloseTutorial}>
          <div className="bg-white rounded-2xl shadow-lg max-w-lg w-full p-6 relative" onClick={e => e.stopPropagation()}>
            <button className="absolute top-2 right-2 text-gray-400 hover:text-gray-700 text-2xl" onClick={handleCloseTutorial}>&times;</button>
            <div className="font-bold text-2xl mb-2 text-[#6c63ff]">{tutorialSteps[tutorialStep].title}</div>
            <div className="mb-6 text-gray-700">{tutorialSteps[tutorialStep].content}</div>
            <div className="flex justify-between items-center mt-4">
              <button
                className="bg-[#ecebfc] text-[#6c63ff] px-4 py-2 rounded-lg font-semibold hover:bg-[#ecebfc] transition-colors"
                onClick={() => setTutorialStep(s => Math.max(0, s - 1))}
                disabled={tutorialStep === 0}
              >
                Previous
              </button>
              <div className="flex gap-1">
                {tutorialSteps.map((_, idx) => (
                  <span key={idx} className={`w-2 h-2 rounded-full inline-block ${idx === tutorialStep ? 'bg-[#6c63ff]' : 'bg-[#ecebfc]'}`}></span>
                ))}
              </div>
              {tutorialStep === tutorialSteps.length - 1 ? (
                <button
                  className="bg-[#6c63ff] text-white px-4 py-2 rounded-lg font-semibold hover:bg-[#5ad1e6] transition-colors"
                  onClick={handleCloseTutorial}
                >
                  Finish
                </button>
              ) : (
                <button
                  className="bg-[#6c63ff] text-white px-4 py-2 rounded-lg font-semibold hover:bg-[#5ad1e6] transition-colors"
                  onClick={() => setTutorialStep(s => Math.min(tutorialSteps.length - 1, s + 1))}
                >
                  Next
                </button>
              )}
            </div>
          </div>
        </div>
      )}
      {showActiveUsersModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40" onClick={() => setShowActiveUsersModal(false)}>
          <div className="bg-white rounded shadow-lg max-w-2xl w-full p-8 relative" onClick={e => e.stopPropagation()}>
            <button className="absolute top-2 right-2" onClick={() => setShowActiveUsersModal(false)}>&times;</button>
            <h3 className="font-bold mb-4">Active Users Today</h3>
            <div className="flex gap-2 mb-4">
              {['all', 'admin', 'student', 'teacher'].map(role => (
                <button
                  key={role}
                  className={`px-3 py-1 rounded ${activeUsersRole === role ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}
                  onClick={() => setActiveUsersRole(role)}
                >
                  {role.charAt(0).toUpperCase() + role.slice(1)}
                </button>
              ))}
            </div>
            <div className="mb-4 text-gray-700 font-semibold">
              {activeUsersRole === 'all' && `${activeUsersTodayCount} user${activeUsersTodayCount === 1 ? '' : 's'} logged in today.`}
              {activeUsersRole === 'admin' && `${activeUsersTodayCount} admin${activeUsersTodayCount === 1 ? '' : 's'} logged in today.`}
              {activeUsersRole === 'student' && `${activeUsersTodayCount} student${activeUsersTodayCount === 1 ? '' : 's'} logged in today.`}
              {activeUsersRole === 'teacher' && `${activeUsersTodayCount} teacher${activeUsersTodayCount === 1 ? '' : 's'} logged in today.`}
            </div>
            <table className="w-full text-left mb-6">
              <thead>
                <tr>
                  <th className="py-2">Name</th><th className="py-2">Email</th><th className="py-2">Phone</th><th className="py-2">Role</th><th className="py-2">Login Time</th>
                </tr>
              </thead>
              <tbody>
                {activeUsersToday.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center text-gray-500 py-4">
                      {activeUsersRole === 'all' && 'There are no users who logged in today.'}
                      {activeUsersRole === 'admin' && 'There are no admins who logged in today.'}
                      {activeUsersRole === 'student' && 'There are no students who logged in today.'}
                      {activeUsersRole === 'teacher' && 'There are no teachers who logged in today.'}
                    </td>
                  </tr>
                ) : (
                  activeUsersToday.map(user => (
                    <tr key={user.userId} className="border-t">
                      <td className="py-3 whitespace-nowrap">{user.name ? user.name : 'N/A'}</td>
                      <td className="py-3 whitespace-nowrap">{user.email ? user.email : 'N/A'}</td>
                      <td className="py-3 whitespace-nowrap">{user.phone ? user.phone : 'N/A'}</td>
                      <td className="py-3 whitespace-nowrap">{user.role ? user.role : 'N/A'}</td>
                      <td className="py-3 whitespace-nowrap">{user.loginTime ? new Date(user.loginTime).toLocaleString() : 'N/A'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
            {/* Pagination Controls */}
            <div className="flex justify-center items-center gap-4 mt-2">
              <button
                className="px-4 py-2 rounded bg-gray-200 text-gray-700 font-semibold disabled:opacity-50"
                onClick={() => setActiveUsersPage(p => Math.max(1, p - 1))}
                disabled={activeUsersPage === 1}
              >
                Previous
              </button>
              <span className="font-semibold">{activeUsersPage} / {activeUsersTotalPages}</span>
              <button
                className="px-4 py-2 rounded bg-gray-200 text-gray-700 font-semibold disabled:opacity-50"
                onClick={() => setActiveUsersPage(p => Math.min(activeUsersTotalPages, p + 1))}
                disabled={activeUsersPage === activeUsersTotalPages}
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}
      {showPendingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40" onClick={() => setShowPendingModal(false)}>
          <div className="bg-white rounded shadow-lg max-w-3xl w-full p-8 relative" onClick={e => e.stopPropagation()}>
            <button className="absolute top-2 right-2 text-gray-400 hover:text-gray-700 text-xl" onClick={() => setShowPendingModal(false)}>&times;</button>
            <h3 className="font-bold mb-4 text-[#ff5e62] text-2xl">Pending Approvals</h3>
            {pendingLoading ? (
              <div className="text-center text-gray-500 py-8">Loading...</div>
            ) : (
              <Fragment>
                <div className="mb-8 w-full overflow-x-auto">
                  <h4 className="font-semibold text-lg mb-3 text-[#ff5e62]">Teacher Verifications</h4>
                  {pendingTeachers.length === 0 ? (
                    <div className="text-gray-500">No teachers pending verification.</div>
                  ) : (
                    <table className="w-full text-left mb-4 border rounded-lg overflow-hidden">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="py-2 px-3 font-bold">Name</th>
                          <th className="py-2 px-3 font-bold">Email</th>
                          <th className="py-2 px-3 font-bold">Role</th>
                          <th className="py-2 px-3 font-bold">Semester</th>
                          <th className="py-2 px-3 font-bold">University</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pendingTeachers.map((user, idx) => (
                          <tr key={user._id} className={idx % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                            <td className="py-2 px-3 whitespace-nowrap">{user.name}</td>
                            <td className="py-2 px-3 whitespace-nowrap">{user.email}</td>
                            <td className="py-2 px-3 whitespace-nowrap">Teacher</td>
                            <td className="py-2 px-3 whitespace-nowrap">{user.semester || 'N/A'}</td>
                            <td className="py-2 px-3 whitespace-nowrap">{user.university?.name || user.university || 'N/A'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
                <div className="w-full overflow-x-auto">
                  <h4 className="font-semibold text-lg mb-3 text-[#ff5e62]">Student Verifications</h4>
                  {pendingStudents.length === 0 ? (
                    <div className="text-gray-500">No students pending verification.</div>
                  ) : (
                    <table className="w-full text-left border rounded-lg overflow-hidden">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="py-2 px-3 font-bold">Name</th>
                          <th className="py-2 px-3 font-bold">Email</th>
                          <th className="py-2 px-3 font-bold">Role</th>
                          <th className="py-2 px-3 font-bold">Semester</th>
                          <th className="py-2 px-3 font-bold">University</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pendingStudents.map((user, idx) => (
                          <tr key={user._id} className={idx % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                            <td className="py-2 px-3 whitespace-nowrap">{user.name}</td>
                            <td className="py-2 px-3 whitespace-nowrap">{user.email}</td>
                            <td className="py-2 px-3 whitespace-nowrap">Student</td>
                            <td className="py-2 px-3 whitespace-nowrap">{user.semester || 'N/A'}</td>
                            <td className="py-2 px-3 whitespace-nowrap">{user.university?.name || user.university || 'N/A'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </Fragment>
            )}
          </div>
        </div>
      )}
      </div>
  </div>
);
};

export default AdminDashboard; 