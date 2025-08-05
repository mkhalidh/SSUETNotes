import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { logout } from '../../redux/slices/authSlice';
import UserManagement from '../../components/admin/UserManagement';
import ContentManagement from '../../components/admin/ContentManagement';
import UniversityManagement from '../../components/admin/UniversityManagement';
import NotificationSender from '../../components/admin/Notifications/NotificationSender';
import NotificationList from '../../components/admin/Notifications/NotificationList';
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
import TeacherVerification from '../../components/admin/TeacherVerification';
import { Helmet } from 'react-helmet';
import FeaturedNotes from '../../components/admin/FeaturedNotes';
import { io } from 'socket.io-client';
import FeedbackAnalytics from '../../components/admin/Feedback/FeedbackAnalytics';
import FeedbackManager from '../../components/admin/Feedback/FeedbackManager';
import PaymentRequestManager from '../../components/admin/PaymentRequestManager';
import AdminTopBar from '../../components/layout/admin/AdminTopBar';
import AdminSidebar from '../../components/layout/admin/AdminSidebar';
import AdminDashboardOverview from '../../components/layout/admin/AdminDashboardOverview';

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
      <AdminTopBar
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
        <AdminSidebar
          sections={sections}
          activeSection={activeSection}
          setActiveSection={setActiveSection}
          onLogout={handleLogout}
        />
        {/* Main Content */}
        <main className="flex-1 p-10">
          {/* Section Content */}
          {activeSection === 'dashboard' && (
            <AdminDashboardOverview
              stats={stats}
              loading={loading}
              error={error}
              unreadCount={unreadCount}
              recentUsers={recentUsers}
              recentContent={recentContent}
              activeUsersTodayCount={activeUsersTodayCount}
              setShowActiveUsersModal={setShowActiveUsersModal}
              setShowPendingModal={setShowPendingModal}
              setActiveSection={setActiveSection}
            />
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