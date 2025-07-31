import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useSelector } from 'react-redux';

const PaymentStatus = () => {
  const [paymentRequests, setPaymentRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    if (user?.email) {
      fetchPaymentRequests();
    }
  }, [user?.email]);

  const fetchPaymentRequests = async () => {
    try {
      setLoading(true);
      // Note: This endpoint would need to be created to allow users to view their own payment requests
      const response = await axios.get(`/api/payment-requests/my-requests`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setPaymentRequests(response.data.data || []);
    } catch (error) {
      setError('Failed to load payment requests');
      console.error('Error fetching payment requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800'
    };
    return `px-2 py-1 rounded-full text-xs font-medium ${badges[status] || 'bg-gray-100 text-gray-800'}`;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatAmount = (amount) => {
    return `PKR ${parseFloat(amount).toLocaleString()}`;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-32">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center text-red-600 p-4">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Your Payment Requests</h3>
        
        {paymentRequests.length === 0 ? (
          <div className="text-center text-gray-500 py-8">
            <svg className="w-12 h-12 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
            </svg>
            <p>No payment requests found.</p>
            <p className="text-sm mt-2">Submit a payment proof to get started.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {paymentRequests.map((request) => (
              <div key={request._id} className="border rounded-lg p-4 bg-gray-50">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h4 className="font-semibold text-gray-800">Payment Request #{request._id.slice(-6)}</h4>
                    <p className="text-sm text-gray-600">Submitted on {formatDate(request.createdAt)}</p>
                  </div>
                  <span className={getStatusBadge(request.status)}>
                    {request.status}
                  </span>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                  <div>
                    <p className="text-sm text-gray-600">Amount</p>
                    <p className="font-semibold">{formatAmount(request.amount)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Payment Date</p>
                    <p className="font-semibold">{formatDate(request.paymentDate)}</p>
                  </div>
                </div>
                
                {request.processedAt && (
                  <div className="border-t pt-3">
                    <p className="text-sm text-gray-600">Processed on {formatDate(request.processedAt)}</p>
                    {request.adminNotes && (
                      <p className="text-sm text-gray-700 mt-1">
                        <span className="font-medium">Admin Notes:</span> {request.adminNotes}
                      </p>
                    )}
                  </div>
                )}
                
                {request.status === 'pending' && (
                  <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                    <p className="text-sm text-blue-700">
                      Your payment request is under review. We'll notify you once it's processed.
                    </p>
                  </div>
                )}
                
                {request.status === 'approved' && (
                  <div className="mt-3 p-3 bg-green-50 rounded-lg">
                    <p className="text-sm text-green-700">
                      Your payment has been approved! Your subscription is now active.
                    </p>
                  </div>
                )}
                
                {request.status === 'rejected' && (
                  <div className="mt-3 p-3 bg-red-50 rounded-lg">
                    <p className="text-sm text-red-700">
                      Your payment request was rejected. Please check the admin notes above and submit a new request if needed.
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentStatus; 