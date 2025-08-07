import React from 'react';

const NotificationsDropdown = ({
  notifDropdownRef,
  notifDropdownLoading,
  recentNotifications,
  currentUserId,
  handleMarkAsRead,
  setSelectedNotification
}) => (
  <div ref={notifDropdownRef} className="absolute right-0 top-full mt-2 w-96 bg-[#2C2C2C] rounded-xl shadow-2xl z-50 ">
    <div className="p-6 border-b border-[#404040] bg-[#2C2C2C] rounded-2xl font-bold text-white text-lg">Notifications</div>
    <div className="max-h-96 overflow-y-auto divide-y divide-[#404040]">
      {notifDropdownLoading ? (
        <div className="p-6 text-center text-[#a0a0a0]">Loading...</div>
      ) : recentNotifications.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-8 text-[#a0a0a0]">
          <svg className="w-10 h-10 mb-2" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V4a2 2 0 10-4 0v1.341C7.67 7.165 6 9.388 6 12v2.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
          <span>No notifications.</span>
        </div>
      ) : (
        recentNotifications.map((n) => (
          <div
            key={n._id}
            className={`flex gap-3 items-start p-4 border-b border-[#404040] last:border-b-0 rounded-b-md cursor-pointer transition-colors ${n.readBy && n.readBy.includes(currentUserId) ? 'bg-[#111111]' : 'bg-[#3b82f6]/10'} hover:bg-[#333333]`}
            onClick={() => setSelectedNotification(n)}
          >
            <div className="flex-1">
              <div className="font-bold text-sm mb-1 text-white">Click to open notification</div>
              <div className="text-sm text-white truncate mb-1">{n.subject}</div>
              <div className="text-xs text-[#a0a0a0]">{new Date(n.createdAt || n.timestamp).toLocaleString()}</div>
              {n.createdBy && n.createdBy.email && (
                <div className="text-xs text-[#a0a0a0] mt-1">From: {n.createdBy.email}</div>
              )}
            </div>
            {!n.readBy || !n.readBy.includes(currentUserId) ? (
              <button
                className="ml-2 text-xs text-[#3b82f6] underline"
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
);

export default NotificationsDropdown;