import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { EyeIcon } from '@heroicons/react/24/outline';
import { useSelector } from 'react-redux';
import { Helmet } from 'react-helmet';

const roleLabels = {
  student: 'Student',
  teacher: 'Teacher',
  admin: 'Admin',
};

const PAGE_SIZE = 5;

const NotificationList = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedRole, setSelectedRole] = useState('all');
  const [showReadModal, setShowReadModal] = useState(false);
  const [modalNotification, setModalNotification] = useState(null);
  const [readUsers, setReadUsers] = useState([]);
  const [unreadUsers, setUnreadUsers] = useState([]);
  const [modalLoading, setModalLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const { token } = useSelector((state) => state.auth);

  useEffect(() => {
    setLoading(true);
    setError(null);
    const fetchNotifications = async () => {
      try {
        const response = await axios.get('/api/notifications/history?limit=100', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setNotifications(response.data.data || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load notifications');
      } finally {
        setLoading(false);
      }
    };
    fetchNotifications();
  }, []);

  // Filter by role and subject
  const filtered = (selectedRole === 'all'
    ? notifications
    : notifications.filter(n => n.targetRoles && n.targetRoles.includes(selectedRole))
  ).filter(n => n.subject && n.subject.toLowerCase().includes(search.toLowerCase()));

  // Pagination logic
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE) || 1;
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // Reset to page 1 if search or role changes
  useEffect(() => { setPage(1); }, [search, selectedRole]);

  const handleShowReadModal = async (notification) => {
    setModalNotification(notification);
    setShowReadModal(true);
    setModalLoading(true);
    // Fetch all users for the relevant roles
    const token = localStorage.getItem('token');
    let users = [];
    if (notification.targetRoles && notification.targetRoles.length > 0) {
      const promises = notification.targetRoles.map((role) =>
        axios.get(`/api/users/role/${role}`, { headers: { Authorization: `Bearer ${token}` } })
      );
      const results = await Promise.all(promises);
      users = results.flatMap(res => res.data.data || []);
    }
    // Deduplicate users by email and role
    const uniqueUsersMap = {};
    users.forEach(u => {
      const key = `${u.email}|${u.role}`;
      if (!uniqueUsersMap[key]) {
        uniqueUsersMap[key] = u;
      }
    });
    const uniqueUsers = Object.values(uniqueUsersMap);
    // Split users into read/unread
    const readIds = (notification.readBy || []).map(id => id.toString());
    setReadUsers(uniqueUsers.filter(u => readIds.includes(u._id)));
    setUnreadUsers(uniqueUsers.filter(u => !readIds.includes(u._id)));
    setModalLoading(false);
  };

  const deleteNotification = async (id) => {
    if (!confirm('Are you sure you want to delete this notification?')) {
      return;
    }
    try {
      await axios.delete(`/api/notifications/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNotifications(notifications.filter(n => n._id !== id));
    } catch (err) {
      alert('Failed to delete notification');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f5f6fa] font-sans">
      <Helmet>
        <title>Admin Notifications | SSUET Notes Platform</title>
        <meta name="description" content="View and manage all notifications sent to users on the SSUET Notes admin panel. Track read/unread status and notification history." />
        <meta name="keywords" content="admin, notifications, SSUET, notes, educational platform, notification management, user notifications, dashboard" />
        <meta name="robots" content="noindex, nofollow" />
        {/* Open Graph */}
        <meta property="og:title" content="Admin Notifications | SSUET Notes Platform" />
        <meta property="og:description" content="View and manage all notifications sent to users on the SSUET Notes admin panel. Track read/unread status and notification history." />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="SSUET Notes Platform" />
        <meta property="og:url" content="https://ssuetnotes.com/admin/notifications" />
        {/* Twitter Card */}
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content="Admin Notifications | SSUET Notes Platform" />
        <meta name="twitter:description" content="View and manage all notifications sent to users on the SSUET Notes admin panel." />
        {/* Custom Meta */}
        <meta name="admin-panel-section" content="notifications" />
      </Helmet>
      <main className="flex-1 flex flex-col items-center justify-start p-4 sm:p-6 md:p-8">
        <div className="bg-white rounded-2xl shadow p-2 sm:p-4 md:p-6 w-full max-w-5xl">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 mb-4">
            <div className="flex gap-2 flex-wrap">
              <button
                className={`px-3 py-1 rounded-lg font-semibold border transition-colors duration-150 ${selectedRole === 'all' ? 'bg-[#6c63ff] text-white' : 'bg-white text-[#6c63ff] hover:bg-[#ecebfc]'}`}
                onClick={() => setSelectedRole('all')}
              >
                All
              </button>
              {Object.keys(roleLabels).map(role => (
                <button
                  key={role}
                  className={`px-3 py-1 rounded-lg font-semibold border transition-colors duration-150 ${selectedRole === role ? 'bg-[#6c63ff] text-white' : 'bg-white text-[#6c63ff] hover:bg-[#ecebfc]'}`}
                  onClick={() => setSelectedRole(role)}
                >
                  {roleLabels[role]}
                </button>
              ))}
            </div>
            <input
              type="text"
              placeholder="Search by subject..."
              className="border rounded-lg px-3 py-2 w-full md:w-64 font-sans text-base"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          {loading ? (
            <div className="text-center text-gray-500 font-sans">Loading...</div>
          ) : error ? (
            <div className="text-center text-red-500 font-sans">{error}</div>
          ) : filtered.length === 0 ? (
            <div className="text-center text-gray-500 font-sans">No notifications found.</div>
          ) : (
            <>
              <div className="overflow-x-auto w-full">
                <table className="min-w-full table-auto font-sans">
                  <thead>
                    <tr className="bg-gray-100 rounded-2xl">
                      <th className="px-4 py-2 text-center font-bold">Subject</th>
                      <th className="px-4 py-2 text-center font-bold">Message</th>
                      <th className="px-4 py-2 text-center font-bold">Target Roles</th>
                      <th className="px-4 py-2 text-center font-bold">Date</th>
                      <th className="px-4 py-2 text-center font-bold">Sender Email</th>
                      <th className="px-4 py-2 text-center font-bold">Read By</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginated.map(n => (
                      <tr key={n._id} className="border-b">
                        <td className="px-4 py-2 font-semibold text-blue-700 text-center">{n.subject}</td>
                        <td className="px-4 py-2 text-gray-800 text-center">{n.message}</td>
                        <td className="px-4 py-2 text-center">
                          {n.targetRoles && n.targetRoles.length > 0
                            ? n.targetRoles.map(r => roleLabels[r] || r).join(', ')
                            : '—'}
                        </td>
                        <td className="px-4 py-2 text-xs text-gray-500 text-center">{new Date(n.createdAt || n.timestamp).toLocaleString()}</td>
                        <td className="px-4 py-2 text-xs text-gray-500 text-center">{
                          n.createdBy && typeof n.createdBy === 'object' && n.createdBy.email
                            ? n.createdBy.email
                            : typeof n.createdBy === 'string'
                              ? n.createdBy
                              : '—'
                        }</td>
                        <td className="px-4 py-2 text-xs text-gray-500 text-center">{n.readBy ? n.readBy.length : 0}
                          <button
                            className="ml-2 text-[#6c63ff] hover:bg-[#ecebfc] rounded-lg p-1 transition-colors"
                            title="View read/unread users"
                            onClick={() => handleShowReadModal(n)}
                          >
                            <EyeIcon className="w-5 h-5 inline" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {/* Pagination */}
              <div className="flex justify-center items-center gap-2 mt-4 flex-wrap">
                <button
                  className="px-2 py-1 rounded-lg font-semibold border transition-colors duration-150 disabled:opacity-50 bg-white hover:bg-[#ecebfc]"
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                >
                  Prev
                </button>
                <span>Page {page} of {totalPages}</span>
                <button
                  className="px-2 py-1 rounded-lg font-semibold border transition-colors duration-150 disabled:opacity-50 bg-white hover:bg-[#ecebfc]"
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                >
                  Next
                </button>
              </div>
            </>
          )}
          {/* Read/Unread Users Modal */}
          {showReadModal && modalNotification && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40 font-sans p-2 sm:p-0" onClick={() => setShowReadModal(false)}>
              <div className="bg-white rounded-2xl shadow-lg max-w-lg w-full p-4 sm:p-6 relative" onClick={e => e.stopPropagation()}>
                <button className="absolute top-2 right-2 text-gray-400 hover:text-gray-700 text-2xl" onClick={() => setShowReadModal(false)}>&times;</button>
                <div className="font-bold text-lg mb-2">Read Status for: <span className="text-blue-700">{modalNotification.subject}</span></div>
                {modalLoading ? (
                  <div className="text-center text-gray-500">Loading...</div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <div className="font-semibold mb-1 text-green-700">Read By ({readUsers.length})</div>
                      <ul className="max-h-48 overflow-y-auto text-sm">
                        {readUsers.length === 0 ? <li className="text-gray-400">None</li> :
                          readUsers.map(u => (
                            <li key={u._id} className="mb-1">{u.name} <span className="text-xs text-gray-500">({u.email}, {u.role})</span></li>
                          ))}
                      </ul>
                    </div>
                    <div>
                      <div className="font-semibold mb-1 text-red-700">Unread By ({unreadUsers.length})</div>
                      <ul className="max-h-48 overflow-y-auto text-sm">
                        {unreadUsers.length === 0 ? <li className="text-gray-400">None</li> :
                          unreadUsers.map(u => (
                            <li key={u._id} className="mb-1">{u.name} <span className="text-xs text-gray-500">({u.email}, {u.role})</span></li>
                          ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default NotificationList; 