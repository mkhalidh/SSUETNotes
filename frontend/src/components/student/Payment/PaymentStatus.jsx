import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { useSelector } from 'react-redux';

const PaymentStatus = () => {
  const [paymentRequests, setPaymentRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState('all');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const { user } = useSelector((state) => state.auth);
  const [selectedImage, setSelectedImage] = useState(null);


  useEffect(() => {
    // Always try to fetch payment requests when component mounts
    fetchPaymentRequests();
  }, []);

  const fetchPaymentRequests = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const token = sessionStorage.getItem('token');
      console.log('🔍 Debug - Token exists:', !!token);
      console.log('🔍 Debug - User from Redux:', user);
      
      if (!token) {
        setError('Please log in to view your payment requests');
        setLoading(false);
        return;
      }
      
      console.log('🔍 Debug - Making API request to /api/payment-requests/my-requests');
      
      const response = await axios.get(`/api/payment-requests/my-requests`, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      console.log('🔍 Debug - API Response:', response.data);
      setPaymentRequests(response.data.data || []);
    } catch (error) {
      console.error('❌ Error fetching payment requests:', error);
      console.error('❌ Error response:', error.response?.data);
      console.error('❌ Error status:', error.response?.status);
      
      if (error.response?.status === 401) {
        setError('Please log in to view your payment requests');
      } else if (error.response?.status === 403) {
        setError('Access denied. Please contact support.');
      } else {
        setError('Failed to load payment requests. Please try again.');
      }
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

  // Generate month options for the last 12 months
  const monthOptions = useMemo(() => {
    const options = [{ value: 'all', label: 'All Months' }];
    const currentDate = new Date();
    
    for (let i = 0; i < 12; i++) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
      const value = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const label = date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
      options.push({ value, label });
    }
    
    return options;
  }, []);

  // Filter payment requests based on selected filters
  const filteredPaymentRequests = useMemo(() => {
    let filtered = [...paymentRequests];

    // Filter by month
    if (selectedMonth !== 'all') {
      filtered = filtered.filter(request => {
        const requestDate = new Date(request.createdAt);
        const requestMonth = `${requestDate.getFullYear()}-${String(requestDate.getMonth() + 1).padStart(2, '0')}`;
        return requestMonth === selectedMonth;
      });
    }

    // Filter by date range
    if (dateRange.start && dateRange.end) {
      const startDate = new Date(dateRange.start);
      const endDate = new Date(dateRange.end);
      endDate.setHours(23, 59, 59); // Include the entire end date
      
      filtered = filtered.filter(request => {
        const requestDate = new Date(request.createdAt);
        return requestDate >= startDate && requestDate <= endDate;
      });
    }

    return filtered;
  }, [paymentRequests, selectedMonth, dateRange]);

  const handleMonthChange = (e) => {
    setSelectedMonth(e.target.value);
  };

  const handleDateRangeChange = (field, value) => {
    setDateRange(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const clearFilters = () => {
    setSelectedMonth('all');
    setDateRange({ start: '', end: '' });
  };

  // Calculate stats for the filtered results
  const stats = useMemo(() => {
    const total = filteredPaymentRequests.length;
    const pending = filteredPaymentRequests.filter(r => r.status === 'pending').length;
    const approved = filteredPaymentRequests.filter(r => r.status === 'approved').length;
    const rejected = filteredPaymentRequests.filter(r => r.status === 'rejected').length;
    const totalAmount = filteredPaymentRequests.reduce((sum, r) => sum + (r.amount || 0), 0);

    return { total, pending, approved, rejected, totalAmount };
  }, [filteredPaymentRequests]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-32">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center p-4">
        <div className="text-red-600 mb-4">
          {error}
        </div>
        <button
          onClick={fetchPaymentRequests}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4 ">
      <div className="dark-card rounded-lg shadow p-6 ">
        <h3 className="text-lg font-semibold text-[#a0a0a0] mb-4">All Payment Requests</h3>
        
        {/* Filters Section */}
        <div className="mb-6 p-4 dark-card rounded-lg">
          <div className="flex flex-col lg:flex-row gap-4 items-end">
            {/* Month Filter */}
            <div className="flex-1">
              <label className="block text-sm font-medium text-[#a0a0a0] mb-2">
                Filter by Month
              </label>
              <select
                value={selectedMonth}
                onChange={handleMonthChange}
                className="w-full px-3 py-2 dark-input text-white border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                {monthOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Date Range Filter */}
            <div className="flex-1">
              <label className="block text-sm font-medium text-[#a0a0a0] mb-2">
                Date Range
              </label>
              <div className="flex gap-2">
                <input
                  type="date"
                  value={dateRange.start}
                  onChange={(e) => handleDateRangeChange('start', e.target.value)}
                  className="flex-1 px-3 py-2 dark-input border hover:cursor-pointer rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Start Date"
                />
                <span className="flex items-center text-gray-500">to</span>
                <input
                  type="date"
                  value={dateRange.end}
                  onChange={(e) => handleDateRangeChange('end', e.target.value)}
                  className="flex-1 px-3 py-2 border dark-input  hover:cursor-pointer rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="End Date"
                />
              </div>
            </div>

            {/* Clear Filters Button */}
            <div>
              <button
                onClick={clearFilters}
                className="px-4 py-2 hover:cursor-pointer bg-[#2c2c2c] text-white rounded-md hover:bg-gray-700 transition-colors"
              >
                Clear Filters
              </button>
            </div>
          </div>

          {/* Results Summary */}
          <div className="mt-3 text-sm text-[#a0a0a0]">
            Showing {filteredPaymentRequests.length} of {paymentRequests.length} payment requests
            {(selectedMonth !== 'all' || dateRange.start || dateRange.end) && (
              <span className="text-blue-600 font-medium">
                {' '}(filtered)
              </span>
            )}
          </div>

          {/* Stats Cards */}
          {filteredPaymentRequests.length > 0 && (
            <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="bg-blue-50 p-3 rounded-lg text-center">
                <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
                <div className="text-xs text-blue-700">Total Requests</div>
              </div>
              <div className="bg-yellow-50 p-3 rounded-lg text-center">
                <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
                <div className="text-xs text-yellow-700">Pending</div>
              </div>
              <div className="bg-green-50 p-3 rounded-lg text-center">
                <div className="text-2xl font-bold text-green-600">{stats.approved}</div>
                <div className="text-xs text-green-700">Approved</div>
              </div>
              <div className="bg-red-50 p-3 rounded-lg text-center">
                <div className="text-2xl font-bold text-red-600">{stats.rejected}</div>
                <div className="text-xs text-red-700">Rejected</div>
              </div>
            </div>
          )}
        </div>
        
        {paymentRequests.length === 0 ? (
          <div className="text-center text-gray-500 py-8">
            <svg className="w-12 h-12 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
            </svg>
            <p>No payment requests found.</p>
            <p className="text-sm mt-2">Submit a payment proof to get started.</p>
          </div>
                  ) : filteredPaymentRequests.length === 0 ? (
            <div className="text-center text-gray-500 py-8">
              <svg className="w-12 h-12 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
              </svg>
              <p>No payment requests found for the selected filters.</p>
              <p className="text-sm mt-2">Try adjusting your filters or submit a new payment proof.</p>
            </div>
          ) : (
            <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
              {filteredPaymentRequests.map((request) => (
              <div key={request._id} className=" rounded-lg p-4 bg-[#2c2c2c] hover:dark-card-hover">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h4 className="font-semibold text-white">Payment Request #{request._id.slice(-6)}</h4>
                    <p className="text-sm text-[#a0a0a0]">Submitted on {formatDate(request.createdAt)}</p>
                  </div>
                  <span className={getStatusBadge(request.status)}>
                    {request.status}
                  </span>
                </div>
                
                                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                   <div>
                     <p className="text-sm text-gray-300">Amount</p>
                     <p className="font-semibold text-white">{formatAmount(request.amount)}</p>
                   </div>
                   <div>
                     <p className="text-sm text-gray-300">Payment Date</p>
                     <p className="font-semibold text-white">{formatDate(request.paymentDate)}</p>
                   </div>
                 </div>
                 
                 {request.receiptImage && (
                   <div className="mb-3">
                     <p className="text-sm text-gray-600 mb-2">Receipt</p>
                     <div
  className="relative w-32 h-24 cursor-pointer bg-black bg-opacity-40 backdrop-blur-sm rounded overflow-hidden"
  onClick={() => {
    setSelectedImage(`http://localhost:5000/uploads/receipts/${request.receiptImage}`);
  }}
>
  <img 
    src={`http://localhost:5000/uploads/receipts/${request.receiptImage}`}
    alt="Payment Receipt"
    className="w-full h-full object-cover transition-opacity duration-200 hover:opacity-80"
  />
  <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
    <span className="bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded">
      Click to view
    </span>
  </div>
</div>

                   </div>
                 )}
                
                {request.processedAt && (
                  <div className="border-t pt-3">
                    <p className="text-sm text-[#a0a0a0]">Processed on {formatDate(request.processedAt)}</p>
                    {request.adminNotes && (
                      <p className="text-sm text-[#fff] mt-1">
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
      {/* Image Modal */}
      {selectedImage && (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60 backdrop-blur-md transition-opacity duration-300"
    onClick={() => setSelectedImage(null)}
  >
    <div
      className="bg-white rounded shadow-lg max-w-2xl w-full p-4 relative transform transition-transform duration-300 scale-95 opacity-0 animate-fade-in"
      onClick={(e) => e.stopPropagation()}
    >
      <button
        className="absolute top-2 right-2 text-gray-500 hover:text-gray-800 text-xl"
        onClick={() => setSelectedImage(null)}
      >
        &times;
      </button>
      <img
        src={selectedImage}
        alt="Full Receipt"
        className="w-full h-auto max-h-[80vh] object-contain rounded"
      />
    </div>
  </div>
)}


    </div>
  );
};

export default PaymentStatus; 