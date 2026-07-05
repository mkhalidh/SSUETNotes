import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { useDispatch } from 'react-redux';
import { updateProfileImage } from '../../redux/slices/authSlice';
import Swal from 'sweetalert2';
import StudentSectionHeader from '../layout/student/StudentSectionHeader';
import { UserIcon } from '@heroicons/react/24/outline';

const ProfileSection = ({ token }) => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);
  const [form, setForm] = useState({ phone: '', field: '', semester: '' });
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [emailOtpSent, setEmailOtpSent] = useState(false);
  const [emailOtp, setEmailOtp] = useState('');
  const [emailOtpLoading, setEmailOtpLoading] = useState(false);
  const [emailOtpError, setEmailOtpError] = useState(null);
  const [emailOtpSuccess, setEmailOtpSuccess] = useState(false);
  const fileInputRef = useRef();
  const dispatch = useDispatch();

  useEffect(() => {
    fetchProfile();
    // eslint-disable-next-line
  }, []);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/api/users/me', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProfile(res.data.data);
      setForm({
        phone: res.data.data.phone || '',
        field: res.data.data.field || '',
        semester: res.data.data.semester || '',
      });
      setIsEmailVerified(res.data.data.isEmailVerified);
    } catch {
      toast.error('Failed to load profile.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await axios.put('/api/users/me', form, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success('Profile updated!');
      fetchProfile();
    } catch {
      toast.error('Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const uploadRes = await axios.post('/api/uploads/profile', formData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      await axios.put('/api/users/profile-image', {
        profileImageUrl: uploadRes.data.profileUrl,
      }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success('Profile image updated!');
      dispatch(updateProfileImage(uploadRes.data.profileUrl));
      fetchProfile();
    } catch {
      toast.error('Failed to update profile image.');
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

  if (loading) return <div className="text-center py-10">Loading profile...</div>;
  if (!profile) return <div className="text-center py-10 text-red-500">Failed to load profile.</div>;

  return (
    <section>
      <StudentSectionHeader
        title="My Profile"
        subtitle="Manage your account details and verification"
        icon={UserIcon}
      />
      <div className="flex flex-col md:flex-row gap-8">
        <div className="flex flex-col items-center md:w-1/3">
          <img
            src={profile.profileImageUrl ? `${profile.profileImageUrl.startsWith('http') ? '' : 'http://localhost:5000'}${profile.profileImageUrl}` : '/default.png'}
            alt="Profile"
            className="rounded-full w-40 h-40 object-cover mb-4 border"
          />
          <input
            type="file"
            accept="image/*"
            ref={fileInputRef}
            style={{ display: 'none' }}
            onChange={handleImageUpload}
          />
          <button
            className="px-4 py-2 profile-button rounded-3xl font-semibold shadow  transition-colors"
            onClick={() => fileInputRef.current.click()}
            disabled={imageUploading}
          >
            {imageUploading ? 'Uploading...' : 'Change Profile Image'}
          </button>
          {/* Email Verification Section */}
          <div className="mt-4 w-full flex flex-col items-center">
            {isEmailVerified ? (
              <span className="text-green-600 font-semibold flex items-center">Email Verified</span>
            ) : (
              <>
                <span className="text-yellow-600 font-semibold flex items-center gap-1 justify-center"> <img className='w-[30px]  ' src="/image.png" alt="cautious" />
 Email Not Verified</span>
                {!emailOtpSent && (
                  <button
                    className="mt-2 px-4 py-2 rounded-3xl profile-button disabled:opacity-50"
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
        <form className="dark-card rounded-2xl shadow-lg p-6 flex-1" onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-white font-semibold mb-1">Name</label>
            <input
              type="text"
              value={profile.name}
              disabled
              className="w-full px-4 py-2 text-[#a0a0a0] hover:cursor-not-allowed  rounded-lg dark-input"
            />
          </div>
          <div className="mb-4">
            <label className="block text-white font-semibold mb-1">Email</label>
            <input
              type="email"
              value={profile.email}
              disabled
              className="w-full px-4 py-2 dark-input text-[#a0a0a0] rounded-lg hover:cursor-not-allowed  "
            />
          </div>
          <div className="mb-4">
            <label className="block text-white font-semibold mb-1">Phone Number</label>
            <input
              type="tel"
              name="phone"
              value={form.phone}
              // onChange={handleChange}
              disabled
                        className="w-full px-4 py-2 text-[#a0a0a0] hover:cursor-not-allowed  rounded-lg dark-input"
            />
          </div>
          <div className="mb-4">
            <label className="block text-white font-semibold mb-1">University</label>
            <input
              type="text"
              value={profile.university?.name || ''}
              disabled
            className="w-full px-4 py-2 text-[#a0a0a0] hover:cursor-not-allowed  rounded-lg dark-input"
            />
          </div>
          <div className="mb-4">
            <label className="block text-white font-semibold mb-1">Field</label>
            <input
              type="text"
              name="field"
              value={form.field}
              onChange={handleChange}
           className="w-full px-4 py-2 text-white hover:cursor-pointer rounded-lg dark-input"
            />
          </div>
          <div className="mb-4">
            <label className="block text-white font-semibold mb-1">Semester</label>
            <input
              type="text"
              name="semester"
              value={form.semester}
              onChange={handleChange}
             className="w-full px-4 py-2 text-white hover:cursor-pointer  rounded-lg dark-input"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-2 profile-button  rounded-3xl font-semibold shadow  transition-colors "
            disabled={saving}
          >
            {saving ? 'Saving...' : 'Update Profile'}
          </button>
        </form>
      </div>
    </section>
  );
};

export default ProfileSection; 