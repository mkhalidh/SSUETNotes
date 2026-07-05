import React from 'react';

const NotificationsDropdown = ({
  notifDropdownRef,
  notifDropdownLoading,
  recentNotifications,
  currentUserId,
  handleMarkAsRead,
  setSelectedNotification,
}) => (
  <div
    ref={notifDropdownRef}
    className="absolute right-0 top-full mt-2 w-96 bg-[var(--sd-card-bg)] rounded-3xl shadow-donezo-lg border border-[var(--sd-border)] z-50 overflow-hidden"
  >
    <div className="px-6 py-4 border-b border-[var(--sd-border)] font-bold text-[var(--sd-text-primary)] text-base">
      Notifications
    </div>
    <div className="max-h-96 overflow-y-auto divide-y divide-[var(--sd-border)]">
      {notifDropdownLoading ? (
        <div className="p-6 text-center text-[var(--sd-text-secondary)]">Loading...</div>
      ) : recentNotifications.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-8 text-[var(--sd-text-secondary)]">
          <svg className="w-10 h-10 mb-2 opacity-40" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V4a2 2 0 10-4 0v1.341C7.67 7.165 6 9.388 6 12v2.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
          <span>No notifications.</span>
        </div>
      ) : (
        recentNotifications.map((n) => (
          <div
            key={n._id}
            className={`flex gap-3 items-start p-4 cursor-pointer transition-colors ${
              n.readBy && n.readBy.includes(currentUserId)
                ? 'bg-[var(--sd-card-bg)]'
                : 'bg-[var(--sd-accent-muted)]'
            } hover:bg-[var(--sd-card-hover)]`}
            onClick={() => setSelectedNotification(n)}
          >
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-xs mb-1 text-[var(--sd-accent)]">Click to open</div>
              <div className="text-sm text-[var(--sd-text-primary)] truncate mb-1">{n.subject}</div>
              <div className="text-xs text-[var(--sd-text-secondary)]">
                {new Date(n.createdAt || n.timestamp).toLocaleString()}
              </div>
            </div>
            {!n.readBy || !n.readBy.includes(currentUserId) ? (
              <button
                className="ml-2 text-xs text-[var(--sd-accent)] font-medium hover:underline flex-shrink-0"
                onClick={(e) => {
                  e.stopPropagation();
                  handleMarkAsRead(n._id);
                }}
              >
                Mark read
              </button>
            ) : null}
          </div>
        ))
      )}
    </div>
  </div>
);

export default NotificationsDropdown;
