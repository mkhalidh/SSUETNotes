import React, { useState } from 'react';
import axios from 'axios';
import { useSelector } from 'react-redux';

import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css'; 

// Simple dark theme CSS for DatePicker
const customDatePickerStyles = `
  .react-datepicker {
    background-color: #1a1a1a !important;
    border: 1px solid #404040 !important;
    color: white !important;
    font-family: inherit !important;
    border-radius: 12px !important;
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5) !important;
  }

  .react-datepicker__header {
    background-color: #1a1a1a !important;
    border-bottom: 1px solid #404040 !important;
  }

  .react-datepicker__current-month {
    color: white !important;
    font-weight: 600 !important;
  }

  .react-datepicker__day-names {
    background-color: #2C2C2C !important;
    border-bottom: 1px solid #404040 !important;
  }

  .react-datepicker__day-name {
    color: #a0a0a0 !important;
    font-weight: 500 !important;
  }

  .react-datepicker__month {
    background-color: #1a1a1a !important;
  }

  .react-datepicker__day {
    color: white !important;
    border-radius: 50% !important;
    transition: all 0.2s ease !important;
  }

  .react-datepicker__day--selected,
  .react-datepicker__day--keyboard-selected {
    background-color: #3b82f6 !important;
    color: white !important;
    border-radius: 50% !important;
    font-weight: 600 !important;
  }

  .react-datepicker__day:hover {
    background-color: #374151 !important;
    color: white !important;
    border-radius: 50% !important;
  }

  .react-datepicker__day--today {
    background-color: #6b7280 !important;
    color: white !important;
    border-radius: 50% !important;
    font-weight: 600 !important;
  }

  .react-datepicker__day--disabled {
    color: #555 !important;
    background-color: transparent !important;
    cursor: not-allowed !important;
  }

  .react-datepicker__day--outside-month {
    color: #666 !important;
  }

  .react-datepicker__navigation-icon::before {
    border-color: #a0a0a0 !important;
  }

  .react-datepicker__navigation:hover .react-datepicker__navigation-icon::before {
    border-color: white !important;
  }

  .react-datepicker__month-dropdown,
  .react-datepicker__year-dropdown {
    background-color: #2C2C2C !important;
    border: 1px solid #404040 !important;
    color: white !important;
  }

  .react-datepicker__month-option,
  .react-datepicker__year-option {
    color: white !important;
    background-color: #2C2C2C !important;
  }

  .react-datepicker__month-option:hover,
  .react-datepicker__year-option:hover {
    background-color: #374151 !important;
  }

  .react-datepicker__month-option--selected,
  .react-datepicker__year-option--selected {
    background-color: #3b82f6 !important;
    color: white !important;
  }
`;

// Inject custom styles only once
if (typeof document !== 'undefined' && !document.getElementById('datepicker-styles')) {
  const styleElement = document.createElement('style');
  styleElement.id = 'datepicker-styles';
  styleElement.textContent = customDatePickerStyles;
  document.head.appendChild(styleElement);
}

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

  const [paymentDate, setPaymentDate] = useState(null);

  const handleDateChange = (date) => {
    setPaymentDate(date);
    if (date) {
      setFormData(prev => ({
        ...prev,
        paymentDate: date.toISOString().split('T')[0] // Format as YYYY-MM-DD
      }));
    }
  };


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

  const uploadReceiptToCloudinary = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await axios.post('/api/uploads/receipts', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return res.data.receiptUrl;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      let receiptUrl = '';
      if (receipt) {
        receiptUrl = await uploadReceiptToCloudinary(receipt);
      }

      const formDataToSend = new FormData();
      formDataToSend.append('name', senderName);
      formDataToSend.append('email', senderEmail);
      formDataToSend.append('amount', formData.amount);
      formDataToSend.append('paymentDate', formData.paymentDate);
      formDataToSend.append('paymentTime', formData.paymentTime);
      formDataToSend.append('subscriptionPlan', formData.subscriptionPlan);
      if (receiptUrl) {
        formDataToSend.append('receiptUrl', receiptUrl);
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
    <div className="max-w-md mx-auto   dark-card rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold text-[#a0a0a0]  mb-6 text-center">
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
          <label htmlFor="name" className="block text-sm text-[#a0a0a0] font-medium  mb-1">
            Full Name <span className='text-red-500'> *</span>
          </label>
          <input
            type="text"
            id="name"
            name="name"
            onChange={handleInputChange}
            value={senderName}
            readOnly
            className="w-full dark-input border rounded-lg px-3 py-2 cursor-not-allowed font-sans text-base"
            placeholder="Enter your full name"
          />
        </div>

        <div>
          <label htmlFor="email" className="block text-sm font-medium text-[#a0a0a0] mb-1">
            Email Address <span className='text-red-500'> *</span>
          </label>
          <input
            type="email"
            id="email"
            name="email"
            onChange={handleInputChange}
            value={senderEmail}
            readOnly
            className="w-full border dark-input rounded-lg px-3 py-2  cursor-not-allowed font-sans text-base"
            placeholder="Enter your email address"
          />
        </div>

        <div>
          <label htmlFor="subscriptionPlan" className="block text-sm font-medium text-[#a0a0a0] mb-1">
            Subscription Plan <span className='text-red-500'>*</span>
          </label>
          <select
            id="subscriptionPlan"
            name="subscriptionPlan"
            value={formData.subscriptionPlan}
            onChange={handleInputChange}
            required
            className="w-full dark-input px-3 py-2 border  rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="monthly">Monthly Plan - PKR 500 (30 days)</option>
          </select>
        </div>

        <div>
          <label htmlFor="amount" className="block text-sm font-medium text-[#a0a0a0] mb-1">
            Amount Paid (PKR) <span className='text-red-500'>*</span>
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
            className="w-full dark-input px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Enter amount paid"
          />
        </div>

        <div>
          <label htmlFor="paymentDate" className="block text-sm font-medium text-[#a0a0a0] mb-1">
            Payment Date <span className='text-red-500'> *</span>
          </label>
          <DatePicker
            selected={paymentDate}
            onChange={handleDateChange}
            dateFormat="MMMM dd, yyyy"
            maxDate={new Date()}
            placeholderText="📅 Select payment date"
            className="w-full px-4 py-3 border-2 border-gray-600 bg-gray-800 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 hover:border-gray-500"
            showWeekNumbers={false}
            showMonthDropdown={true}
            showYearDropdown={true}
            dropdownMode="select"
            popperPlacement="bottom-start"
            showPopperArrow={false}
            autoComplete="off"
            isClearable={true}
            clearButtonTitle="Clear date"
            closeOnScroll={true}
          />
        </div>

        <div>
          <label htmlFor="paymentTime" className="block text-sm font-medium text-[#a0a0a0] mb-1">
            Payment Time <span className='text-red-500'>*</span>
          </label>
          <input
            type="time"
            id="paymentTime"
            name="paymentTime"
            value={formData.paymentTime}
            onChange={handleInputChange}
            required
            className="w-full dark-input px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <div>
          <label htmlFor="receipt" className="block text-sm font-medium text-[#a0a0a0] mb-1">
            Receipt Image <span className='text-red-500'>*</span>
          </label>
          <input
            type="file"
            id="receipt"
            name="receipt"
            onChange={handleFileChange}
            accept="image/*"
            required
            className="w-full px-3 py-2 border border-gray-600 bg-gray-800 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-blue-600 file:text-white hover:file:bg-blue-700"
          />
          <p className="text-xs text-[#a0a0a0] mt-1">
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

      <div className="mt-6 p-4 bg-gray-800 border border-gray-600 rounded-md">
        <h3 className="text-sm font-medium text-[#a0a0a0] mb-2">Instructions:</h3>
        <ul className="text-xs text-[#a0a0a0] space-y-1">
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