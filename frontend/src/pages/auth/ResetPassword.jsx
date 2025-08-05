import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet';

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);
  const [step, setStep] = useState(token ? 2 : 1);

  const [tokenValid, setTokenValid] = useState(null); // null = not checked yet

  // Validate token when page loads (only if step = 2)
  useEffect(() => {
    if (step === 2) {
      const validateToken = async () => {
        try {
          const res = await axios.get(`/api/auth/resetpassword/${token}`);
          if (res.data.success) {
            setTokenValid(true);
          } else {
            setTokenValid(false);
            setError('Invalid or expired token');
          }
        } catch (err) {
          setTokenValid(false);
          setError('Invalid or expired token');
        }
      };
      validateToken();
    }
  }, [step, token]);

  const handleRequestReset = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await axios.post('/api/auth/forgotpassword', { email });
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send reset email');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }
    try {
      await axios.put(`/api/auth/resetpassword/${token}`, { password: newPassword });
      setSuccess(true);
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-green-50">
      <Helmet>
        <title>Reset Password | SSUET Notes Platform</title>
      </Helmet>
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
        <h2 className="text-2xl font-bold mb-6 text-center text-blue-700">Reset Password</h2>

        {/* Step 1: Request reset link */}
        {step === 1 && (
          <form onSubmit={handleRequestReset} className="space-y-5">
            <div>
              <label className="block mb-1 font-medium text-gray-700">Email Address</label>
              <input
                type="email"
                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-400"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
            </div>
            {error && <div className="p-3 bg-red-100 text-red-700 rounded-lg">{error}</div>}
            {success && <div className="p-3 bg-green-100 text-green-700 rounded-lg">Reset link sent! Check your email.</div>}
            <button
              type="submit"
              className="w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              disabled={loading}
            >
              {loading ? 'Sending...' : 'Send Reset Link'}
            </button>
          </form>
        )}

        {/* Step 2: Reset password (validate token first) */}
        {step === 2 && (
          <>
            {tokenValid === null && (
              <div className="text-gray-500 text-center">Validating token...</div>
            )}

            {tokenValid === false && (
              <div className="text-red-600 text-center font-medium">{error}</div>
            )}

            {tokenValid && (
              <form onSubmit={handleResetPassword} className="space-y-5">
                <div>
                  <label className="block mb-1 font-medium text-gray-700">New Password</label>
                  <input
                    type="password"
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-400"
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    required
                    minLength={6}
                  />
                </div>
                <div>
                  <label className="block mb-1 font-medium text-gray-700">Confirm Password</label>
                  <input
                    type="password"
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-400"
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    required
                    minLength={6}
                  />
                </div>
                {error && <div className="p-3 bg-red-100 text-red-700 rounded-lg">{error}</div>}
                {success && <div className="p-3 bg-green-100 text-green-700 rounded-lg">Password reset! Redirecting to login...</div>}
                <button
                  type="submit"
                  className="w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  disabled={loading}
                >
                  {loading ? 'Resetting...' : 'Reset Password'}
                </button>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default ResetPassword;
