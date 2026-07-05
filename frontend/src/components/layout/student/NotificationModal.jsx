import React from 'react';

const NotificationModal = ({ notification, onClose }) => {
  if (!notification) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--sd-overlay)] backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="dark-card max-w-md w-full mx-4 p-6 relative transform transition-transform duration-300 scale-95 opacity-0 animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="absolute top-4 right-4 text-[var(--sd-text-muted)] hover:text-[var(--sd-text-primary)] text-xl w-8 h-8 flex items-center justify-center rounded-xl hover:bg-[var(--sd-nav-hover)] transition-colors"
          onClick={onClose}
        >
          &times;
        </button>
        <div className="font-bold text-lg mb-2 text-[var(--sd-text-primary)]">Notification</div>
        <div className="text-[var(--sd-accent)] font-semibold mb-2">{notification.subject}</div>
        <div className="mb-2 text-[var(--sd-text-primary)] whitespace-pre-line">{notification.message}</div>
        {notification.imageUrl && (
          <img
            src={notification.imageUrl}
            alt="Notification"
            className="w-full max-h-60 object-contain rounded-2xl mb-2"
          />
        )}
        <div className="text-xs text-[var(--sd-text-secondary)]">
          {new Date(notification.createdAt || notification.timestamp).toLocaleString()}
        </div>
      </div>
    </div>
  );
};

export default NotificationModal;
