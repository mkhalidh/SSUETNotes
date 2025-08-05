import React from 'react';
import { UserGroupIcon, DocumentTextIcon, AcademicCapIcon, StarIcon, BellIcon } from '@heroicons/react/24/outline';

const AdminDashboardOverview = ({
  stats,
  loading,
  error,
  unreadCount,
  recentUsers,
  recentContent,
  activeUsersTodayCount,
  setShowActiveUsersModal,
  setShowPendingModal,
  setActiveSection
}) => (
  <section>
    <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-8">
      <h2 className="text-3xl font-bold text-gray-800 mb-4 md:mb-0">Dashboard</h2>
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
                <span className='text-sm'>View Details</span>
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
                <span className='text-sm'>Review</span>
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
);

export default AdminDashboardOverview;