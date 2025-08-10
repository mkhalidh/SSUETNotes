import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Helmet } from 'react-helmet';

const roles = [
  { value: '', label: 'All Roles' },
  { value: 'admin', label: 'Admin' },
  { value: 'teacher', label: 'Teacher' },
  { value: 'student', label: 'Student' },
];
const subFilters = [
  { value: 'all', label: 'All' },
  { value: 'subscribed', label: 'Subscribed' },
  { value: 'unsubscribed', label: 'Unsubscribed' },
];

function UserManagement({ token }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [subFilter, setSubFilter] = useState('all');
  // Modal state
  const [viewUser, setViewUser] = useState(null);
  const [viewSub, setViewSub] = useState(null);
  const [editUser, setEditUser] = useState(null);
  const [editName, setEditName] = useState('');
  const [editRole, setEditRole] = useState('student');
  // const [editPhone, setEditPhone] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);

  // Fetch users and subscriptions
  useEffect(() => {
    fetchUsers();
    // eslint-disable-next-line
  }, [page, role, search, token]);

  const fetchUsers = () => {
    setLoading(true);
    setError(null);
    let url = `/api/users?page=${page}&limit=10`;
    if (role) url = `/api/users/role/${role}?page=${page}&limit=10`;
    if (search) url = `/api/users/search?query=${encodeURIComponent(search)}`;
    Promise.all([
      axios.get(url, { headers: { Authorization: `Bearer ${token}` } }),
    ])
      .then(([userRes]) => {
        setUsers(userRes.data.data || []);
        setTotalPages(Math.ceil((userRes.data.count || 1) / 10));
      })
      .catch((err) => setError(err.response?.data?.message || 'Failed to load users'))
      .finally(() => setLoading(false));
  };

  // Filter users by subscription status
  const filteredUsers = users.filter((user) => {
    if (subFilter === 'all') return true;
    if (subFilter === 'subscribed') return user.isSubscribed;
    if (subFilter === 'unsubscribed') return !user.isSubscribed;
    return true;
  });

  // Calculate subscription stats
  const subscriptionStats = useMemo(() => {
    const total = users.length;
    const subscribed = users.filter(user => user.isSubscribed).length;
    const unsubscribed = users.filter(user => !user.isSubscribed).length;
    
    return { total, subscribed, unsubscribed };
  }, [users]);

  // View user logic
  const handleView = async (userId) => {
    setActionLoading(true);
    setActionError(null);
    try {
      const userRes = await axios.get(`/api/users/${userId}`, { headers: { Authorization: `Bearer ${token}` } });
      const subRes = await axios.get(`/api/subscriptions/user/${userId}`, { headers: { Authorization: `Bearer ${token}` } });
      setViewUser(userRes.data.data);
      setViewSub(subRes.data.data || null); 
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to load user details');
    } finally {
      setActionLoading(false);
    }
  };

  // Edit user logic
  const handleEdit = async (userId) => {
    setActionLoading(true);
    setActionError(null);
    try {
      const userRes = await axios.get(`/api/users/${userId}`, { headers: { Authorization: `Bearer ${token}` } });
      setEditUser(userRes.data.data);
      setEditName(userRes.data.data.name);
      setEditRole(userRes.data.data.role);
      // setEditPhone(userRes.data.data.phone || '');
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to load user for edit');
    } finally {
      setActionLoading(false);
    }
  };
  const handleEditSave = async () => {
    setActionLoading(true);
    setActionError(null);
    try {
      await axios.put(`/api/users/${editUser._id}`, { 
        name: editName, 
        role: editRole,
        phone: editPhone
      }, { headers: { Authorization: `Bearer ${token}` } });
      setEditUser(null);
      fetchUsers();
      toast.success('User updated successfully!');
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to update user');
      toast.error(err.response?.data?.message || 'Failed to update user');
    } finally {
      setActionLoading(false);
    }
  };

  // Delete user logic
  const handleDelete = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) return;
    setActionLoading(true);
    setActionError(null);
    try {
      await axios.delete(`/api/users/${userId}`, { headers: { Authorization: `Bearer ${token}` } });
      fetchUsers();
      toast.success('User deleted successfully!');
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to delete user');
      toast.error(err.response?.data?.message || 'Failed to delete user');
    } finally {
      setActionLoading(false);
    }
  };

  // Verify user logic
  const handleVerify = async (userId) => {
    if (!window.confirm('Are you sure you want to verify this user?')) return;
    setActionLoading(true);
    setActionError(null);
    try {
      await axios.post(`/api/users/${userId}/verify`, { status: 'approved' }, { headers: { Authorization: `Bearer ${token}` } });
      fetchUsers();
      toast.success('User verified successfully!');
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to verify user');
      toast.error(err.response?.data?.message || 'Failed to verify user');
    } finally {
      setActionLoading(false);
    }
  };

  // Subscribe user logic
  const handleSubscribe = async (userId) => {
    if (!window.confirm('Are you sure you want to subscribe this user for 30 days?')) return;
    setActionLoading(true);
    setActionError(null);
    try {
      // Create a subscription using the existing subscription system
      await axios.post(`/api/subscriptions`, { 
        user: userId,
        plan: 'monthly', // Use monthly plan for 30 days
        planType: 'monthly',
        status: 'active',
        adminNotes: 'Manually subscribed by admin'
      }, { headers: { Authorization: `Bearer ${token}` } });
      
      // Update user subscription status using the new endpoint
      const monthlyEndDate = new Date();
      monthlyEndDate.setDate(monthlyEndDate.getDate() + 30);
      
      await axios.put(`/api/users/${userId}/subscription`, {
        isSubscribed: true,
        subscriptionExpiresAt: monthlyEndDate,
        subscription: {
          plan: 'monthly',
          isActive: true,
          startDate: new Date(),
          endDate: monthlyEndDate,
          autoRenew: false
        },
        subscriptionPlan: 'monthly'
      }, { headers: { Authorization: `Bearer ${token}` } });
      
      fetchUsers();
      toast.success('User subscribed successfully for 30 days!');
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to subscribe user');
      toast.error(err.response?.data?.message || 'Failed to subscribe user');
    } finally {
      setActionLoading(false);
    }
  };

  // Unsubscribe user logic
  const handleUnsubscribe = async (userId) => {
    if (!window.confirm('Are you sure you want to unsubscribe this user?')) return;
    setActionLoading(true);
    setActionError(null);
    try {
      // First get the user's active subscription
      const userResponse = await axios.get(`/api/users/${userId}`, { 
        headers: { Authorization: `Bearer ${token}` } 
      });
      
      const user = userResponse.data.data;
      
      // Find the user's active subscription
      const subscriptionsResponse = await axios.get(`/api/subscriptions/user/${userId}`, { 
        headers: { Authorization: `Bearer ${token}` } 
      });
      
      if (subscriptionsResponse.data.data && subscriptionsResponse.data.data.length > 0) {
        // Find the active subscription
        const activeSubscription = subscriptionsResponse.data.data.find(sub => 
          sub.status === 'active' || sub.status === 'trial'
        );
        
        if (activeSubscription) {
          // Cancel the subscription
          await axios.put(`/api/subscriptions/${activeSubscription._id}`, {
            status: 'cancelled',
            autoRenew: false
          }, { headers: { Authorization: `Bearer ${token}` } });
        }
      }
      
      // Reset user subscription to trial status using the new endpoint
      const trialEndDate = new Date();
      trialEndDate.setDate(trialEndDate.getDate() + 3);
      
      await axios.put(`/api/users/${userId}/subscription`, {
        isSubscribed: false,
        subscriptionExpiresAt: null,
        subscription: {
          plan: 'trial',
          isActive: true,
          startDate: new Date(),
          endDate: trialEndDate,
          autoRenew: false
        },
        subscriptionPlan: null,
        subscriptionId: null
      }, { headers: { Authorization: `Bearer ${token}` } });
      
      fetchUsers();
      toast.success('User unsubscribed successfully and reset to trial!');
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to unsubscribe user');
      toast.error(err.response?.data?.message || 'Failed to unsubscribe user');
    } finally {
      setActionLoading(false);
    }
  };

  // Verify phone number logic
  // const handleVerifyPhone = async (userId) => {
  //   if (!window.confirm('Are you sure you want to verify this user\'s phone number?')) return;
  //   setActionLoading(true);
  //   setActionError(null);
  //   try {
  //     await axios.put(`/api/users/${userId}`, { 
  //       isPhoneVerified: true 
  //     }, { headers: { Authorization: `Bearer ${token}` } });
  //     fetchUsers();
  //     toast.success('Phone number verified successfully!');
  //   } catch (err) {
  //     setActionError(err.response?.data?.message || 'Failed to verify phone number');
  //     toast.error(err.response?.data?.message || 'Failed to verify phone number');
  //   } finally {
  //     setActionLoading(false);
  //   }
  // };  

  return (
    <div className="min-h-screen flex flex-col bg-[#f5f6fa] font-sans">
      <Helmet>
        <title>User Management | Admin | SSUET Notes Platform</title>
        <meta name="description" content="Manage users, approve or reject accounts, and control user roles on the SSUET Notes admin panel." />
        <meta name="keywords" content="admin, user management, SSUET, notes, educational platform, manage users, dashboard, approve users" />
        <meta name="robots" content="noindex, nofollow" />
        {/* Open Graph */}
        <meta property="og:title" content="User Management | Admin | SSUET Notes Platform" />
        <meta property="og:description" content="Manage users, approve or reject accounts, and control user roles on the SSUET Notes admin panel." />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="SSUET Notes Platform" />
        <meta property="og:url" content="https://ssuetnotes.com/admin/users" />
        {/* Twitter Card */}
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content="User Management | Admin | SSUET Notes Platform" />
        <meta name="twitter:description" content="Manage users, approve or reject accounts, and control user roles on the SSUET Notes admin panel." />
        {/* Custom Meta */}
        <meta name="admin-panel-section" content="user-management" />
      </Helmet>
      <main className="flex-1 flex flex-col items-center justify-start p-8 font-sans">
        <div className="bg-white rounded-2xl shadow p-6 w-full max-w-5xl">
          {/* Controls */}
          <div className="flex flex-col md:flex-row md:items-center gap-4 mb-4">
            <input
              type="text"
              placeholder="Search users..."
              className="border rounded-lg px-3 py-2 flex-1 font-sans text-base"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
            <select
              className="border rounded-lg px-3 py-2 font-sans text-base"
              value={role}
              onChange={(e) => { setRole(e.target.value); setPage(1); }}
            >
              {roles.map((r) => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
            <div className="flex gap-2">
              {subFilters.map((f) => (
                <button
                  key={f.value}
                  className={`px-3 py-2 rounded-lg font-semibold border transition-colors duration-150 ${subFilter === f.value ? 'bg-[#6c63ff] text-white' : 'bg-white text-[#6c63ff] hover:bg-[#ecebfc]'}`}
                  onClick={() => setSubFilter(f.value)}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Subscription Stats */}
          <div className="mb-4 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg text-center">
              <div className="text-2xl font-bold text-blue-600">{subscriptionStats.total}</div>
              <div className="text-sm text-blue-700">Total Users</div>
            </div>
            <div className="bg-green-50 p-4 rounded-lg text-center">
              <div className="text-2xl font-bold text-green-600">{subscriptionStats.subscribed}</div>
              <div className="text-sm text-green-700">Subscribed</div>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg text-center">
              <div className="text-2xl font-bold text-gray-600">{subscriptionStats.unsubscribed}</div>
              <div className="text-sm text-gray-700">Unsubscribed</div>
            </div>
          </div>
          {/* Table */}
          {loading ? (
            <div className="font-sans">Loading users...</div>
          ) : error ? (
            <div className="text-red-600 font-sans">{error}</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm font-sans">
                <thead>
                  <tr className="bg-gray-100 rounded-2xl">
                    <th className="p-2 text-left font-bold">Name</th>
                    <th className="p-2 text-left font-bold">Email</th>
                    <th className="p-2 text-left font-bold">Role</th>
                    <th className="p-2 text-left font-bold">Status</th>
                    <th className="p-2 text-left font-bold">Subscription</th>
                    <th className="p-2 text-left font-bold">Whatsapp Number</th>
                    <th className="p-2 text-left font-bold">Profile Image</th>

                    <th className="p-2 text-left font-bold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.length === 0 ? (
                    <tr><td colSpan={8} className="text-center p-4 font-sans">No users found.</td></tr>
                  ) : filteredUsers.map((user) => {
                    return (
                      <tr key={user._id} className="border-b">
                        <td className="p-2 font-sans">{user.name}</td>
                        <td className="p-2 font-sans">{user.email}</td>
                        <td className="p-2 font-sans">{user.role}</td>
                        
                        <td className="p-2 font-sans">
                          <span className={user.isVerified ? 'text-green-600 font-semibold' : 'text-yellow-600 font-semibold'}>
                            {user.isVerified ? 'Verified' : 'Pending'}
                          </span>
                        </td>
                        <td className="p-2 font-sans">
                          {user.isSubscribed ? (
                            <div className="flex flex-col gap-1">
                              <span className="text-green-600 font-semibold">Active</span>
                              {user.subscriptionExpiresAt && (
                                <span className="text-xs text-gray-500">
                                  Expires: {new Date(user.subscriptionExpiresAt).toLocaleDateString()}
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="text-gray-500 italic">None</span>
                          )}
                        </td>
                        <td className="p-2 font-sans">
                          {user.phone ? (
                            <div className="flex flex-col gap-1">
                              <span className="text-gray-800">{user.phone}</span>
                              {user.isPhoneVerified ? (
                                <span className="text-xs text-green-600">✓ Verified</span>
                              ) : (
                                <span className="text-xs text-yellow-600">⚠ Not Verified</span>
                              )}
                            </div>
                          ) : (
                            <span className="text-gray-500 italic">Not provided</span>
                          )}
                        </td>
                        <td className="p-2 font-sans">
                          {user.profileImageUrl ? (
                            <img
                              src={user.profileImageUrl}
                              alt="Profile"
                              className="w-10 h-10 object-cover rounded-full cursor-pointer"
                              onClick={() => setSelectedImage(user.profileImageUrl)}
                            />
                          ) : (
                            <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center text-gray-500 text-sm">
                              <span>?</span>
                            </div>
                          )}
                        </td>

                        <td className="p-2 flex gap-2 flex-wrap font-sans">
                            <button className="text-[#6c63ff] font-semibold underline rounded-lg px-2 py-1 hover:bg-[#ecebfc] transition-colors" title="View" onClick={() => handleView(user._id)}>View</button>
                            <button className="text-yellow-600 font-semibold underline rounded-lg px-2 py-1 hover:bg-yellow-50 transition-colors" title="Edit" onClick={() => handleEdit(user._id)}>Edit</button>
                            <button className="text-red-600 font-semibold underline rounded-lg px-2 py-1 hover:bg-red-100 transition-colors" title="Delete" onClick={() => handleDelete(user._id)}>Delete</button>
                          {!user.isVerified && (
                              <button className="text-green-600 font-semibold underline rounded-lg px-2 py-1 hover:bg-green-50 transition-colors" title="Verify" onClick={() => handleVerify(user._id)} disabled={actionLoading}>Verify</button>
                          )}
                          {user.isSubscribed ? (
                            <button 
                              className="text-orange-600 font-semibold underline rounded-lg px-2 py-1 hover:bg-orange-50 transition-colors" 
                              title="Unsubscribe" 
                              onClick={() => handleUnsubscribe(user._id)} 
                              disabled={actionLoading}
                            >
                              Unsubscribe
                            </button>
                          ) : (
                            <button 
                              className="text-green-600 font-semibold underline rounded-lg px-2 py-1 hover:bg-green-50 transition-colors" 
                              title="Subscribe" 
                              onClick={() => handleSubscribe(user._id)} 
                              disabled={actionLoading}
                            >
                              Subscribe
                            </button>
                          )}
                          {user.phone && !user.isPhoneVerified && (
                            <button 
                              className="text-blue-600 font-semibold underline rounded-lg px-2 py-1 hover:bg-blue-50 transition-colors" 
                              title="Verify Phone" 
                              onClick={() => handleVerifyPhone(user._id)} 
                              disabled={actionLoading}
                            >
                              Verify Phone
                            </button>
                          )}
                        </td>
                        
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          {/* Pagination */}
          <div className="flex justify-center mt-4 gap-2 font-sans">
            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i + 1}
                className={`px-3 py-1 rounded-lg font-semibold border transition-colors duration-150 ${page === i + 1 ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 hover:bg-blue-50'}`}
                onClick={() => setPage(i + 1)}
              >
                {i + 1}
              </button>
            ))}
          </div>
          {/* View Modal */}
          {viewUser && (
            <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 font-sans">
              <div className="bg-white rounded-2xl shadow-lg p-6 w-full max-w-md relative">
                <button className="absolute top-2 right-2 text-gray-400 hover:text-gray-700 text-2xl" onClick={() => setViewUser(null)}>&times;</button>
                <h3 className="text-xl font-bold mb-2">User Details</h3>
                {actionLoading ? <div>Loading...</div> : actionError ? <div className="text-red-600">{actionError}</div> : (
                  <>
                    <div><b>Name:</b> {viewUser.name}</div>
                    <div><b>Email:</b> {viewUser.email}</div>
                    <div><b>Role:</b> {viewUser.role}</div>
                              <div><b>Phone:</b> {viewUser.phone || 'Not provided'}</div>
          <div><b>Phone Verified:</b> {viewUser.isPhoneVerified ? 'Yes' : 'No'}</div>
          {viewUser.phone && !viewUser.isPhoneVerified && (
            <div className="mt-2">
              <button 
                className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 transition-colors"
                onClick={() => handleVerifyPhone(viewUser._id)}
                disabled={actionLoading}
              >
                Verify Phone Number
              </button>
            </div>
          )}
                    <div><b>Status:</b> {viewUser.isVerified ? 'Verified' : 'Pending'}</div>
                    <div><b>Created:</b> {new Date(viewUser.createdAt).toLocaleDateString()}</div>
                    <div><b>Last Login:</b> {viewUser.lastLogin ? new Date(viewUser.lastLogin).toLocaleDateString() : 'Never'}</div>
                  </>
                )}
              </div>
            </div>
          )}
          {/* Edit Modal */}
          {editUser && (
            <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 font-sans">
              <div className="bg-white rounded-2xl shadow-lg p-6 w-full max-w-md relative">
                <button className="absolute top-2 right-2 text-gray-400 hover:text-gray-700 text-2xl" onClick={() => setEditUser(null)}>&times;</button>
                <h3 className="text-xl font-bold mb-2">Edit User</h3>
                {actionLoading ? <div>Saving...</div> : actionError ? <div className="text-red-600">{actionError}</div> : (
                  <form onSubmit={e => { e.preventDefault(); handleEditSave(); }}>
                    <div className="mb-2">
                      <label className="block mb-1 font-semibold">Name</label>
                      <input className="border rounded-lg px-3 py-2 w-full font-sans text-base" value={editName} onChange={e => setEditName(e.target.value)} required />
                    </div>
                    <div className="mb-2">
                      <label className="block mb-1 font-semibold">Role</label>
                      <select className="border rounded-lg px-3 py-2 w-full font-sans text-base" value={editRole} onChange={e => setEditRole(e.target.value)} required>
                        {roles.filter(r => r.value).map(r => (
                          <option key={r.value} value={r.value}>{r.label}</option>
                        ))}
                      </select>
                    </div>
                    <div className="mb-2">
                      <label className="block mb-1 font-semibold">Phone Number</label>
                      <input 
                        className="border rounded-lg px-3 py-2 w-full font-sans text-base" 
                        value={editPhone} 
                        onChange={e => setEditPhone(e.target.value)} 
                        placeholder="Enter phone number"
                        type="tel"
                      />
                    </div>
                    <div className="flex gap-2 mt-4">
                      <button type="submit" className="bg-[#6c63ff] text-white px-4 py-2 rounded-lg font-semibold hover:bg-[#5ad1e6] transition-colors">Save</button>
                      <button type="button" className="bg-[#ecebfc] text-[#6c63ff] px-4 py-2 rounded-lg font-semibold hover:bg-[#ecebfc] transition-colors" onClick={() => setEditUser(null)}>Cancel</button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          )}
        </div>
        {viewUser && (
  <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 font-sans">
    <div className="bg-white rounded-2xl shadow-lg p-6 w-full max-w-md relative">
      <button className="absolute top-2 right-2 text-gray-400 hover:text-gray-700 text-2xl" onClick={() => { setViewUser(null); setViewSub(null); }}>&times;</button>
      <h3 className="text-xl font-bold mb-2">User Details</h3>
      {actionLoading ? <div>Loading...</div> : actionError ? <div className="text-red-600">{actionError}</div> : (
        <>
          <div><b>Name:</b> {viewUser.name}</div>
          <div><b>Email:</b> {viewUser.email}</div>
          <div><b>Role:</b> {viewUser.role}</div>
          <div><b>Status:</b> {viewUser.isVerified ? 'Verified' : 'Pending'}</div>
          <div><b>Created:</b> {new Date(viewUser.createdAt).toLocaleDateString()}</div>
          <div><b>Last Login:</b> {viewUser.lastLogin ? new Date(viewUser.lastLogin).toLocaleDateString() : 'Never'}</div>
          <hr className="my-3" />
          <h4 className="font-bold mb-1">Subscription Details</h4>
          {viewUser.isSubscribed ? (
            <>
              <div><b>Status:</b> <span className="text-green-600 font-semibold">Active</span></div>
              {viewUser.subscriptionExpiresAt && (
                <div><b>Expires:</b> {new Date(viewUser.subscriptionExpiresAt).toLocaleDateString()}</div>
              )}
              <div className="mt-2">
                <button 
                  className="bg-orange-600 text-white px-3 py-1 rounded text-sm hover:bg-orange-700 transition-colors"
                  onClick={() => handleUnsubscribe(viewUser._id)}
                  disabled={actionLoading}
                >
                  Unsubscribe User
                </button>
              </div>
            </>
          ) : (
            <>
              <div><b>Status:</b> <span className="text-gray-500 italic">No Subscription</span></div>
              <div className="mt-2">
                <button 
                  className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700 transition-colors"
                  onClick={() => handleSubscribe(viewUser._id)}
                  disabled={actionLoading}
                >
                  Subscribe for 30 Days
                </button>
              </div>
            </>
          )}
        </>
      )}
    </div>
  </div>
)}

      {/* Profile Image Modal */}
      {selectedImage && (
        <div
          className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50"
          onClick={() => setSelectedImage(null)}
        >
          <div className="relative max-w-2xl w-full p-4">
            <img
              src={selectedImage}
              alt="Profile"
              className="w-full max-h-[90vh] object-contain rounded shadow-lg"
            />
            <button
              onClick={() => setSelectedImage(null)}
              className="absolute top-2 right-2 bg-white text-black px-3 py-1 rounded hover:bg-gray-200"
            >
              ✕ Close
            </button>
          </div>
        </div>
      )}

      </main>
    </div>
  );
}

export default UserManagement;