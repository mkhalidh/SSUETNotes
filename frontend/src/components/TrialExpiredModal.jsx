import React from 'react';
import { useNavigate } from 'react-router-dom';

const TrialExpiredModal = ({ isOpen, onClose }) => {
  const navigate = useNavigate();

  const handlePaymentRedirect = () => {
    navigate('/student/payment');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full mx-4">
        <div className="text-center">
          {/* Icon */}
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-red-100 mb-4">
            <svg className="h-8 w-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          
          {/* Title */}
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Trial Expired
          </h3>
          
          {/* Message */}
          <p className="text-sm text-gray-600 mb-6">
            Your trial has expired. Please select a monthly plan to continue accessing all videos.
          </p>
          
          {/* Buttons */}
          <div className="flex flex-col space-y-3">
            <button
              onClick={handlePaymentRedirect}
              className="w-full bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
            >
              Subscribe to Monthly Plan
            </button>
            
            <button
              onClick={onClose}
              className="w-full bg-gray-200 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors"
            >
              Cancel
            </button>
          </div>
          
          {/* Features list */}
          <div className="mt-6 p-4 bg-blue-50 rounded-md">
            <h4 className="text-sm font-medium text-blue-800 mb-2">What's included in Monthly Plan:</h4>
            <ul className="text-xs text-blue-700 space-y-1">
              <li>• Access to all video lectures</li>
              <li>• Access to all course notes</li>
              <li>• Download materials offline</li>
              <li>• Priority support</li>
              <li>• Ad-free experience</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrialExpiredModal; 