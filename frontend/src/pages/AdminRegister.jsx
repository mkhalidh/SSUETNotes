import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Helmet } from 'react-helmet';

const AdminRegister = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    secretCode: '',
    phone: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (!form.phone) {
      setError('Phone number is required');
      return;
    }
    setLoading(true);
    try {
      await axios.post('/api/auth/register-admin', {
        name: form.name,
        email: form.email,
        password: form.password,
        secretCode: form.secretCode,
        phone: form.phone
      });
      setSuccess(true);
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
      <Helmet>
        <title>Admin Registration | SSUET Notes Platform</title>
        <meta name="description" content="Register as an admin on the SSUET Notes Platform. Manage users, content, and platform settings securely." />
        <meta name="keywords" content="admin, registration, SSUET, notes platform, admin signup, educational platform, dashboard" />
        <meta property="og:title" content="Admin Registration | SSUET Notes Platform" />
        <meta property="og:description" content="Register as an admin on the SSUET Notes Platform. Manage users, content, and platform settings securely." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://ssuetnotes.com/admin/register" />
        <meta property="og:site_name" content="SSUET Notes Platform" />
        <meta property="og:image" content="https://ssuetnotes.com/og-image-admin-register.png" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Admin Registration | SSUET Notes Platform" />
        <meta name="twitter:description" content="Register as an admin on the SSUET Notes Platform. Manage users, content, and platform settings securely." />
        <meta name="twitter:image" content="https://ssuetnotes.com/og-image-admin-register.png" />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href="https://ssuetnotes.com/admin/register" />
      </Helmet>
      <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-xl">
        <h2 className="text-2xl font-bold mb-6 text-center">Admin Registration</h2>
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block mb-1 font-medium">Full Name</label>
              <input type="text" name="name" className="w-full border rounded px-3 py-2" value={form.name} onChange={handleChange} required />
            </div>
            <div>
              <label className="block mb-1 font-medium">Email address</label>
              <input type="email" name="email" className="w-full border rounded px-3 py-2" value={form.email} onChange={handleChange} required />
            </div>
            <div>
              <label className="block mb-1 font-medium">Password</label>
              <div className="relative">
                <input type={showPassword ? 'text' : 'password'} name="password" className="w-full border rounded px-3 py-2 pr-10" value={form.password} onChange={handleChange} required minLength={6} />
                <button type="button" className="absolute right-2 top-2 text-gray-500" onClick={() => setShowPassword(v => !v)} tabIndex={-1}>{showPassword ? '🙈' : '👁️'}</button>
              </div>
            </div>
            <div>
              <label className="block mb-1 font-medium">Confirm Password</label>
              <div className="relative">
                <input type={showConfirmPassword ? 'text' : 'password'} name="confirmPassword" className="w-full border rounded px-3 py-2 pr-10" value={form.confirmPassword} onChange={handleChange} required minLength={6} />
                <button type="button" className="absolute right-2 top-2 text-gray-500" onClick={() => setShowConfirmPassword(v => !v)} tabIndex={-1}>{showConfirmPassword ? '🙈' : '👁️'}</button>
              </div>
            </div>
            <div>
              <label className="block mb-1 font-medium">Secret Code</label>
              <input type="text" name="secretCode" className="w-full border rounded px-3 py-2" value={form.secretCode} onChange={handleChange} required />
            </div>
            <div>
              <label className="block mb-1 font-medium">Phone Number</label>
              <input type="tel" name="phone" className="w-full border rounded px-3 py-2" value={form.phone} onChange={handleChange} required />
            </div>
          </div>
          {error && <div className="mt-4 p-3 bg-red-100 text-red-700 rounded">{error}</div>}
          {success && <div className="mt-4 p-3 bg-green-100 text-green-700 rounded">Registration successful! Redirecting to login...</div>}
          <button type="submit" className="btn btn-primary w-full mt-6" disabled={loading}>{loading ? 'Registering...' : 'Sign Up'}</button>
        </form>
        <div className="text-center mt-3">
          <a href="/login" className="text-blue-600 hover:underline">Already have an account? Login</a>
        </div>
      </div>
    </div>
  );
};

export default AdminRegister; 