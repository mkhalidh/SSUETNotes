import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { UserIcon, CameraIcon, CheckCircleIcon, ExclamationCircleIcon } from '@heroicons/react/24/outline';
import { Helmet } from 'react-helmet';
import Swal from 'sweetalert2';

const ProfileManagement = ({ token }) => {
  const [profileData, setProfileData] = useState({
    name: '',
    email: '',
    phone: '',
    subjects: '',
    expertise: '',
    bio: ''
  });
  const [profileImage, setProfileImage] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);
  const [imageUploading, setImageUploading] = useState(false);
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [emailOtpSent, setEmailOtpSent] = useState(false);
  const [emailOtp, setEmailOtp] = useState('');
  const [emailOtpLoading, setEmailOtpLoading] = useState(false);
  const [emailOtpError, setEmailOtpError] = useState(null);
  const [emailOtpSuccess, setEmailOtpSuccess] = useState(false);

  useEffect(() => {
    loadProfileData();
  }, []);

  const getFullImageUrl = (url) => {
    if (!url) return null;
    if (url.startsWith('http')) return url;
    // If already a data URL (base64), return as is
    if (url.startsWith('data:image')) return url;
    // Otherwise, prefix with backend URL
    return `http://localhost:5000${url}`;
  };

  const loadProfileData = async () => {
    try {
      const response = await axios.get('/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` }
      });

      const user = response.data.data;
      setProfileData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        subjects: user.subjects ? user.subjects.join(', ') : '',
        expertise: user.expertise ? user.expertise.join(', ') : '',
        bio: user.bio || ''
      });

      // Set profile image
      if (user.profileImageUrl) {
        setProfileImage(getFullImageUrl(user.profileImageUrl));
      } else {
        // Generate default avatar
        setProfileImage(generateDefaultAvatar(user.name));
      }
      setIsEmailVerified(user.isEmailVerified);
    } catch (err) {
      setError('Failed to load profile data');
    }
  };

  const generateDefaultAvatar = (name) => {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    canvas.width = 150;
    canvas.height = 150;

    // Draw background
    context.fillStyle = '#198754';
    context.fillRect(0, 0, canvas.width, canvas.height);

    // Draw text
    context.fillStyle = '#FFFFFF';
    context.font = '60px Arial';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    const initials = name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase();
    context.fillText(initials, canvas.width / 2, canvas.height / 2);

    return canvas.toDataURL('image/png');
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setProfileData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const updateData = {
        phone: profileData.phone,
        subjects: profileData.subjects.split(',').map(s => s.trim()).filter(s => s),
        expertise: profileData.expertise.split(',').map(s => s.trim()).filter(s => s),
        bio: profileData.bio
      };

      const response = await axios.put('/api/auth/updatedetails', updateData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file
    if (file.size > 5 * 1024 * 1024) {
      setError('File size must be less than 5MB');
      return;
    }

    if (!file.type.match('image.*')) {
      setError('Only image files are allowed');
      return;
    }

    setImageUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await axios.post('/api/uploads/profile', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success && response.data.profileUrl) {
        // Update user profile with new image URL
        await axios.put('/api/users/profile-image', 
          { profileImageUrl: response.data.profileUrl },
          { headers: { Authorization: `Bearer ${token}` } }
        );

        setProfileImage(getFullImageUrl(response.data.profileUrl));
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload image');
    } finally {
      setImageUploading(false);
    }
  };

  // Email OTP handlers
  const handleSendEmailOtp = async () => {
    setEmailOtpLoading(true);
    setEmailOtpError(null);
    setEmailOtpSuccess(false);
    try {
      await axios.post('/api/users/send-email-otp', {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setEmailOtpSent(true);
      setEmailOtpSuccess(true);
      Swal.fire({
        icon: 'success',
        title: 'Verification Code Sent',
        text: 'A verification code has been sent to your email.'
      });
      setTimeout(() => setEmailOtpSuccess(false), 3000);
    } catch (err) {
      setEmailOtpError(err.response?.data?.message || 'Failed to send verification code');
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: err.response?.data?.message || 'Failed to send verification code'
      });
    } finally {
      setEmailOtpLoading(false);
    }
  };
  const handleVerifyEmailOtp = async () => {
    setEmailOtpLoading(true);
    setEmailOtpError(null);
    setEmailOtpSuccess(false);
    try {
      await axios.post('/api/users/verify-email-otp', { otp: emailOtp }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setIsEmailVerified(true);
      setEmailOtpSent(false);
      setEmailOtp('');
      setEmailOtpSuccess(true);
      Swal.fire({
        icon: 'success',
        title: 'Email Verified',
        text: 'Your email has been successfully verified!'
      });
      setTimeout(() => setEmailOtpSuccess(false), 3000);
    } catch (err) {
      setEmailOtpError(err.response?.data?.message || 'Failed to verify code');
      Swal.fire({
        icon: 'error',
        title: 'Verification Failed',
        text: err.response?.data?.message || 'Failed to verify code'
      });
    } finally {
      setEmailOtpLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Helmet>
        <title>Profile Management | Teacher Dashboard | SSUET Notes Platform</title>
        <meta name="description" content="Manage and update your teacher profile, expertise, and bio on the SSUET Notes Platform. Keep your information up to date for students and the admin team." />
        <meta name="keywords" content="teacher, profile management, SSUET, update profile, expertise, bio, dashboard, educational platform" />
        <meta property="og:title" content="Profile Management | Teacher Dashboard | SSUET Notes Platform" />
        <meta property="og:description" content="Manage and update your teacher profile, expertise, and bio on the SSUET Notes Platform. Keep your information up to date for students and the admin team." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://ssuetnotes.com/teacher/profile-management" />
        <meta property="og:site_name" content="SSUET Notes Platform" />
        <meta property="og:image" content="https://ssuetnotes.com/og-image-teacher-profile.png" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Profile Management | Teacher Dashboard | SSUET Notes Platform" />
        <meta name="twitter:description" content="Manage and update your teacher profile, expertise, and bio on the SSUET Notes Platform. Keep your information up to date for students and the admin team." />
        <meta name="twitter:image" content="https://ssuetnotes.com/og-image-teacher-profile.png" />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href="https://ssuetnotes.com/teacher/profile-management" />
      </Helmet>
      {/* Profile Image Section */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <div className="flex flex-col items-center">
          <div className="relative mb-4">
            <img
              src={profileImage || '/default-avatar.png'}
              alt="Profile"
              className="w-32 h-32 rounded-full object-cover border-4 border-green-200"
              onError={e => { e.target.onerror = null; e.target.src = '/default-avatar.png'; }}
            />
            <label className="absolute bottom-0 right-0 bg-green-500 text-white p-2 rounded-full cursor-pointer hover:bg-green-600 transition-colors">
              <CameraIcon className="w-4 h-4" />
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
                disabled={imageUploading}
              />
            </label>
          </div>
          <h3 className="text-xl font-semibold text-gray-800">{profileData.name}</h3>
          <p className="text-gray-600">Teacher</p>
        </div>
      </div>

      {/* Success/Error Messages */}
      {success && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center">
          <CheckCircleIcon className="w-5 h-5 text-green-500 mr-2" />
          <span className="text-green-700">Profile updated successfully!</span>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center">
          <ExclamationCircleIcon className="w-5 h-5 text-red-500 mr-2" />
          <span className="text-red-700">{error}</span>
        </div>
      )}

      {/* Profile Form */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h3 className="text-xl font-semibold mb-6">Profile Information</h3>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                Full Name
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={profileData.name}
                disabled
                className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-500"
              />
              <p className="text-xs text-gray-500 mt-1">Name cannot be changed</p>
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={profileData.email}
                disabled
                className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-500"
              />
              <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
            </div>
          </div>

          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
              Phone Number
            </label>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={profileData.phone}
              onChange={handleInputChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="Enter your phone number"
            />
          </div>

          <div>
            <label htmlFor="subjects" className="block text-sm font-medium text-gray-700 mb-2">
              Subjects (comma-separated)
            </label>
            <input
              type="text"
              id="subjects"
              name="subjects"
              value={profileData.subjects}
              onChange={handleInputChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="e.g., Mathematics, Physics, Computer Science"
            />
          </div>

          <div>
            <label htmlFor="expertise" className="block text-sm font-medium text-gray-700 mb-2">
              Areas of Expertise (comma-separated)
            </label>
            <input
              type="text"
              id="expertise"
              name="expertise"
              value={profileData.expertise}
              onChange={handleInputChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="e.g., Advanced Mathematics, Programming, Data Science"
            />
          </div>

          <div>
            <label htmlFor="bio" className="block text-sm font-medium text-gray-700 mb-2">
              Bio
            </label>
            <textarea
              id="bio"
              name="bio"
              value={profileData.bio}
              onChange={handleInputChange}
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="Tell us about yourself, your teaching experience, and what you're passionate about..."
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-green-700 focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Updating...
              </>
            ) : (
              <>
                <UserIcon className="w-5 h-5 mr-2" />
                Update Profile
              </>
            )}
          </button>
        </form>
      </div>

      {/* Email Verification Section */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h3 className="text-xl font-semibold mb-6">Email Verification</h3>
        <div className="flex flex-col items-center">
          {/* Email Verification Status */}
          <div className="mb-2 w-full flex flex-col items-center">
            {isEmailVerified ? (
              <span className="text-green-600 font-semibold flex items-center"><CheckCircleIcon className="w-5 h-5 mr-1" /> Email Verified</span>
            ) : (
              <>
                <span className="text-yellow-600 font-semibold flex items-center"><ExclamationCircleIcon className="w-5 h-5 mr-1" /> Email Not Verified</span>
                {!emailOtpSent && (
                  <button
                    className="mt-2 px-4 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
                    onClick={handleSendEmailOtp}
                    disabled={emailOtpLoading}
                  >
                    {emailOtpLoading ? 'Sending...' : 'Send Verification Code'}
                  </button>
                )}
                {emailOtpSent && (
                  <div className="mt-2 flex flex-col items-center">
                    <input
                      type="text"
                      value={emailOtp}
                      onChange={e => setEmailOtp(e.target.value)}
                      placeholder="Enter OTP"
                      className="px-3 py-1 border rounded mb-2"
                      maxLength={6}
                    />
                    <button
                      className="px-4 py-1 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
                      onClick={handleVerifyEmailOtp}
                      disabled={emailOtpLoading || !emailOtp}
                    >
                      {emailOtpLoading ? 'Verifying...' : 'Verify'}
                    </button>
                  </div>
                )}
                {emailOtpError && null}
                {emailOtpSuccess && null}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileManagement; 