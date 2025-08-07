import React from 'react';
import SubscriptionStatus from '../../student/subscriptions/SubscriptionStatus';
import { BellIcon, UserIcon, ArrowLeftOnRectangleIcon } from '@heroicons/react/24/outline';
import NotificationsDropdown from './NotificationsDropdown';

const StudentTopBar = ({
  user,
  unreadCount,
  onNotifClick,
  onLogout,
  showNotifDropdown,
  notifDropdownRef,
  notifDropdownLoading,
  recentNotifications,
  currentUserId,
  handleMarkAsRead,
  setSelectedNotification
}) => (
  <header className="flex items-center justify-between px-8 py-4 bg-[#111111] border-b border-[#404040] rounded-2xl text-white sticky top-0 z-20">
    <div className="flex items-center bg-[#1F1F1F] rounded-2xl p-4  gap-4">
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
          className="w-[100px] h-[100px] rounded-full object-cover  shadow"
        />
      ) : (
        <UserIcon className="w-12 h-12 rounded-full bg-[#3b82f6] text-white p-2 border-2 border-[#404040] shadow" />
      )}
      <div className="flex flex-col">
        <span className="text-2xl font-bold tracking-tight">Welcome, {user?.name || 'Student'}</span>
        <SubscriptionStatus />
      </div>
    </div>
    <div className="flex items-center gap-4 relative">
      <button
        className="relative"
        onClick={onNotifClick}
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
        <NotificationsDropdown
          notifDropdownRef={notifDropdownRef}
          notifDropdownLoading={notifDropdownLoading}
          recentNotifications={recentNotifications}
          currentUserId={currentUserId}
          handleMarkAsRead={handleMarkAsRead}
          setSelectedNotification={setSelectedNotification}
        />
      )}
      <button
        className="flex items-center gap-2 px-4 py-3 rounded-2xl text-lg font-medium text-red-400 bg-[#1F1F1F] hover:bg-red-500/10 transition-colors "
        // border border-[#404040]
        onClick={onLogout}
        title="Logout"
      >
        <ArrowLeftOnRectangleIcon className="w-5 h-5" />
        <span className="hidden sm:inline text-red-400">Logout</span>
      </button>
    </div>
  </header>
);

export default StudentTopBar;