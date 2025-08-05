import React from 'react';

const NotificationModal = ({ notification, onClose }) => {
  if (!notification) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40 duration-300" onClick={onClose}>
      <div className="bg-white rounded shadow-lg max-w-md w-full p-6 relative transform transition-transform duration-300 scale-95 opacity-0 animate-fade-in" onClick={e => e.stopPropagation()}>
        <button className="absolute top-2 right-2 text-gray-400 hover:text-gray-700 text-xl" onClick={onClose}>&times;</button>
        <div className="font-bold text-lg mb-2">Notification</div>
        <div className="text-blue-700 font-semibold mb-2">{notification.subject}</div>
        <div className="mb-2 text-gray-800 whitespace-pre-line">{notification.message}</div>
        {notification.imageUrl && (
          <img
            src={notification.imageUrl.startsWith('http') ? notification.imageUrl : `http://localhost:5000${notification.imageUrl}`}
            alt="Notification"
            className="w-full max-h-60 object-contain rounded mb-2"
          />
        )}
        <div className="text-xs text-gray-400">{new Date(notification.createdAt || notification.timestamp).toLocaleString()}</div>
      </div>
    </div>
  );
};

export default NotificationModal;