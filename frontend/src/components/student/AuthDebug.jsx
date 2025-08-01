import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import axios from 'axios';

const AuthDebug = () => {
  const [debugInfo, setDebugInfo] = useState({});
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    const token = sessionStorage.getItem('token');
    setDebugInfo({
      token: token ? 'Token exists' : 'No token found',
      tokenLength: token ? token.length : 0,
      userFromRedux: user ? 'User exists in Redux' : 'No user in Redux',
      userEmail: user?.email || 'No email',
      userRole: user?.role || 'No role'
    });
  }, [user]);

  const testAuth = async () => {
    try {
      const token = sessionStorage.getItem('token');
      const response = await axios.get('/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('✅ Auth test successful:', response.data);
      alert('Authentication is working! Check console for details.');
    } catch (error) {
      console.error('❌ Auth test failed:', error);
      alert('Authentication failed! Check console for details.');
    }
  };

  const testPaymentRequests = async () => {
    try {
      const token = sessionStorage.getItem('token');
      const response = await axios.get('/api/payment-requests/my-requests', {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('✅ Payment requests test successful:', response.data);
      alert('Payment requests API is working! Check console for details.');
    } catch (error) {
      console.error('❌ Payment requests test failed:', error);
      alert('Payment requests API failed! Check console for details.');
    }
  };

  return (
    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
      <h3 className="text-lg font-semibold text-yellow-800 mb-2">🔍 Authentication Debug</h3>
      
      <div className="space-y-2 text-sm">
        <div><strong>Token:</strong> {debugInfo.token}</div>
        <div><strong>Token Length:</strong> {debugInfo.tokenLength}</div>
        <div><strong>Redux User:</strong> {debugInfo.userFromRedux}</div>
        <div><strong>User Email:</strong> {debugInfo.userEmail}</div>
        <div><strong>User Role:</strong> {debugInfo.userRole}</div>
      </div>
      
      <div className="mt-4 space-x-2">
        <button
          onClick={testAuth}
          className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
        >
          Test Auth
        </button>
        <button
          onClick={testPaymentRequests}
          className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700"
        >
          Test Payment Requests
        </button>
      </div>
    </div>
  );
};

export default AuthDebug; 