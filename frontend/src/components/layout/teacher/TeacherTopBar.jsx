import React from 'react';
import { BellIcon, ArrowLeftOnRectangleIcon } from '@heroicons/react/24/outline';
import NotificationsDropdown from '../student/NotificationsDropdown';

const TeacherTopBar = ({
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
  <header className="flex items-center justify-between px-8 py-4 bg-[#198754] shadow text-white sticky top-0 z-20">
    <div className="flex items-center gap-4">
      <span className="text-2xl font-bold tracking-tight">Welcome, {user?.name || 'Teacher'}</span>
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
        className="flex items-center gap-2 px-4 py-2 rounded-lg text-lg font-medium text-red-600 bg-white hover:bg-red-50 transition-colors"
        onClick={onLogout}
        title="Logout"
      >
        <ArrowLeftOnRectangleIcon className="w-5 h-5" />
        <span className="hidden sm:inline text-red-600">Logout</span>
      </button>
    </div>
  </header>
);

export default TeacherTopBar;