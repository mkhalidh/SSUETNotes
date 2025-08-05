import React, { useState } from 'react';
import axios from 'axios';
import { useSelector } from 'react-redux';

const PaymentProofForm = () => {
  const { user } = useSelector((state) => state.auth) || {};
  const senderEmail = user?.email || '';
  const senderName = user?.name || '';
  const [formData, setFormData] = useState({
    name: senderName || '',
    email: senderEmail || '',
    amount: '500',
    paymentDate: '',
    paymentTime: '',
    subscriptionPlan: 'monthly'
  });

  const [receipt, setReceipt] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        setMessage({ type: 'error', text: 'Please select a valid image file (JPG, PNG, GIF, WebP)' });
        return;
      }
      
      // Validate file size (5MB)
      if (file.size > 5 * 1024 * 1024) {
        setMessage({ type: 'error', text: 'File size must be less than 5MB' });
        return;
      }
      
      setReceipt(file);
      setMessage({ type: '', text: '' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('name', senderName);
      formDataToSend.append('email', senderEmail);
      formDataToSend.append('amount', formData.amount);
      formDataToSend.append('paymentDate', formData.paymentDate);
      formDataToSend.append('paymentTime', formData.paymentTime);
      formDataToSend.append('subscriptionPlan', formData.subscriptionPlan);

      if (receipt) {
        formDataToSend.append('receipt', receipt);
      }

      const response = await axios.post('/api/payments/payment-proof', formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      setMessage({ 
        type: 'success', 
        text: 'Payment proof submitted successfully! We will review your request within 24 hours. You will receive an email notification once processed.' 
      });
      
      // Reset form
      setFormData({
        name: '',
        email: '',
        amount: '500',
        paymentDate: '',
        paymentTime: '',
        subscriptionPlan: 'monthly'
      });
      setReceipt(null);
      
      // Clear file input
      const fileInput = document.getElementById('receipt');
      if (fileInput) fileInput.value = '';

    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Something went wrong. Please try again.';
      setMessage({ type: 'error', text: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
        Payment Proof Submission
      </h2>
      
      {message.text && (
        <div className={`mb-4 p-3 rounded-md ${
          message.type === 'success' 
            ? 'bg-green-100 text-green-700 border border-green-300' 
            : 'bg-red-100 text-red-700 border border-red-300'
        }`}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
            Full Name *
          </label>
          <input
            type="text"
            id="name"
            name="name"
            onChange={handleInputChange}
            value={senderName}
            readOnly
            className="w-full border rounded-lg px-3 py-2 bg-gray-100 cursor-not-allowed font-sans text-base"
            placeholder="Enter your full name"
          />
        </div>

        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
            Email Address *
          </label>
          <input
            type="email"
            id="email"
            name="email"
            onChange={handleInputChange}
            value={senderEmail}
            readOnly
            className="w-full border rounded-lg px-3 py-2 bg-gray-100 cursor-not-allowed font-sans text-base"
            placeholder="Enter your email address"
          />
        </div>

        <div>
          <label htmlFor="subscriptionPlan" className="block text-sm font-medium text-gray-700 mb-1">
            Subscription Plan *
          </label>
          <select
            id="subscriptionPlan"
            name="subscriptionPlan"
            value={formData.subscriptionPlan}
            onChange={handleInputChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="monthly">Monthly Plan - PKR 500 (30 days)</option>
          </select>
        </div>

        <div>
          <label htmlFor="amount" className="block text-sm font-medium text-gray-700 mb-1">
            Amount Paid (PKR) *
          </label>
          <input
            type="number"
            id="amount"
            name="amount"
            value={formData.amount}
            onChange={handleInputChange}
            required
            min="500"
            max="500"
            step="0.01"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Enter amount paid"
          />
        </div>

        <div>
          <label htmlFor="paymentDate" className="block text-sm font-medium text-gray-700 mb-1">
            Payment Date *
          </label>
          <input
            type="date"
            id="paymentDate"
            name="paymentDate"
            value={formData.paymentDate}
            onChange={handleInputChange}
            required
            max={new Date().toISOString().split('T')[0]}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <div>
          <label htmlFor="paymentTime" className="block text-sm font-medium text-gray-700 mb-1">
            Payment Time *
          </label>
          <input
            type="time"
            id="paymentTime"
            name="paymentTime"
            value={formData.paymentTime}
            onChange={handleInputChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <div>
          <label htmlFor="receipt" className="block text-sm font-medium text-gray-700 mb-1">
            Receipt Image *
          </label>
          <input
            type="file"
            id="receipt"
            name="receipt"
            onChange={handleFileChange}
            accept="image/*"
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
          />
          <p className="text-xs text-gray-500 mt-1">
            Accepted formats: JPG, PNG, GIF, WebP (max 5MB)
          </p>
        </div>

        <button
          type="submit"
          disabled={loading}
          className={`w-full py-2 px-4 rounded-md text-white font-medium ${
            loading 
              ? 'bg-gray-400 cursor-not-allowed' 
              : 'bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2'
          }`}
        >
          {loading ? 'Submitting...' : 'Submit Payment Proof'}
        </button>
      </form>

      <div className="mt-6 p-4 bg-blue-50 rounded-md">
        <h3 className="text-sm font-medium text-blue-800 mb-2">Instructions:</h3>
        <ul className="text-xs text-blue-700 space-y-1">
          <li>• Make payment via Easypaisa to the provided wallet number</li>
          <li>• Take a screenshot or photo of your payment receipt</li>
          <li>• Fill out this form with your details and upload the receipt</li>
          <li>• We'll review your submission within 24 hours</li>
          <li>• You'll receive an email notification once processed</li>
        </ul>
      </div>
    </div>
  );
};

export default PaymentProofForm; 