import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Helmet } from 'react-helmet';
import Swal from 'sweetalert2';


const Register = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '', email: '', phone: '', password: '', confirmPassword: '', role: 'student', university: '', field: '', semester: '', whatsapp: '', subjects: '', expertise: '', bio: '', profileImage: null
  });
  const [universities, setUniversities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [profilePreview, setProfilePreview] = useState(null);
  const [otpSent, setOtpSent] = useState(false);
const [otpVerified, setOtpVerified] = useState(false);
const [otp, setOtp] = useState('');




  useEffect(() => {
    // Fetch universities
    axios.get('/api/universities').then(res => {
      setUniversities(res.data.data || []);
    }).catch(() => setUniversities([]));
  }, []);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === 'profileImage') {
      setForm({ ...form, profileImage: files[0] });
      if (files[0]) {
        const reader = new FileReader();
        reader.onload = (ev) => setProfilePreview(ev.target.result);
        reader.readAsDataURL(files[0]);
      } else {
        setProfilePreview(null);
      }
    } else {
      setForm({ ...form, [name]: value });
    }
  };


      const sendOtp = async () => {
  try {
    await axios.post('/api/users/send-otp', { phone: form.phone });
    setOtpSent(true);
    // alert('OTP sent to your phone (check WhatsApp or console log in dev)');
    Swal.fire({
  icon: 'info',
  title: 'OTP Sent',
  text: 'Check the terminal (testing mode) and paste OTP here.',
  confirmButtonColor: '#6366f1' // indigo
});
  } catch (err) {
    setError(err.response?.data?.message || 'Failed to send OTP');
  }
};

const verifyOtp = async () => {
  try {
    await axios.post('/api/users/verify-otp', { phone: form.phone, otp });
    setOtpVerified(true);
    // alert('OTP verified! You can now complete registration.');
    Swal.fire({
  icon: 'success',
  title: 'Phone Verified',
  text: 'You can now complete registration.',
  confirmButtonColor: '#22c55e' // green
});
  } catch (err) {
    setError(err.response?.data?.message || 'Invalid OTP');
  }
};


  const handleRoleChange = (e) => {
    setForm({ ...form, role: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

     if (!otpVerified) {
    setError('Please verify your phone number with OTP before registering.');
    return;
  }


    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setLoading(true);
    let profileImageUrl = null;
    try {
      if (form.profileImage) {
        const imgData = new FormData();
        imgData.append('file', form.profileImage);
        const uploadRes = await axios.post('/api/uploads/register/profile', imgData, { headers: { 'Content-Type': 'multipart/form-data' } });
        profileImageUrl = uploadRes.data.profileUrl;
      }
      const regData = {
        name: form.name,
        email: form.email,
        phone: form.phone,
        password: form.password,
        role: form.role,
        university: form.university,
        field: form.field,
        semester: form.semester,
      };
      if (profileImageUrl) regData.profileImageUrl = profileImageUrl;
      if (form.role === 'teacher') {
        regData.whatsapp = form.whatsapp;
        regData.subjects = form.subjects
          .split(',')
          .map(s => s.trim())
          .filter(s => s.length > 0); // Only non-empty subjects
        regData.expertise = form.expertise.split(',').map(e => e.trim());
        regData.bio = form.bio;
      }
      await axios.post('/api/auth/register', regData);
      setSuccess(true);
      Swal.fire({
  icon: 'success',
  title: 'Registration Complete',
  text: 'Redirecting you to login...',
  timer: 2000,
  showConfirmButton: false
});
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (

<div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-indigo-50 via-white to-blue-100">
<Helmet>
         <title>Register | SSUET Notes Platform</title>
      <meta name="description" content="Register as a student or teacher on the SSUET Notes Platform. Access, upload, and manage university notes and study materials." />
      <meta name="keywords" content="register, signup, student, teacher, SSUET, notes platform, educational platform, dashboard, university" />
       <meta property="og:title" content="Register | SSUET Notes Platform" />
     <meta property="og:description" content="Register as a student or teacher on the SSUET Notes Platform. Access, upload, and manage university notes and study materials." />
      <meta property="og:type" content="website" />
      <meta property="og:url" content="https://ssuetnotes.com/register" />
        <meta property="og:site_name" content="SSUET Notes Platform" />
      <meta property="og:image" content="https://ssuetnotes.com/og-image-register.png" />
     <meta name="twitter:card" content="summary_large_image" />
     <meta name="twitter:title" content="Register | SSUET Notes Platform" />
     <meta name="twitter:description" content="Register as a student or teacher on the SSUET Notes Platform. Access, upload, and manage university notes and study materials." />
     <meta name="twitter:image" content="https://ssuetnotes.com/og-image-register.png" />
     <meta name="robots" content="index, follow" />
     <link rel="canonical" href="https://ssuetnotes.com/register" />
   </Helmet>

  <div className="bg-white/70 backdrop-blur-lg rounded-2xl shadow-xl border border-white/20 p-10 w-full max-w-2xl transition-all">
    <h2 className="text-3xl font-extrabold mb-6 text-center text-indigo-700 tracking-tight">
      {otpVerified ? "Complete Registration" : "Verify Your Phone"}
    </h2>

    {/* OTP Step */}
    {!otpVerified && (
      <div className="space-y-5 animate-fadeIn">
        <div>
          <label className="block mb-1 font-medium text-gray-700">Phone Number</label>
          <input
            type="tel"
            name="phone"
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-400 focus:outline-none shadow-sm"
            value={form.phone}
            onChange={handleChange}
            required
          />
        </div>

        <button
          type="button"
          onClick={async () => {
            await sendOtp();
            setOtpSent(true);
          }}
          className="w-full py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          disabled={!form.phone}
        >
          Send OTP
        </button>

        {/* OTP Box */}
        {otpSent && (
          <div className="space-y-2">
            <label className="block text-gray-700">Enter OTP (check terminal)</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="flex-1 border rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-400"
                placeholder="Enter OTP"
              />
              <button
                type="button"
                onClick={verifyOtp}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
              >
                Verify
              </button>
            </div>
            <p className="text-sm text-gray-500 mt-1">
              OTP logged in backend terminal (testing mode).
            </p>
          </div>
        )}

        {error && <div className="p-3 bg-red-100 text-red-700 rounded-lg">{error}</div>}
        {otpVerified && (
          <div className="p-3 bg-green-100 text-green-700 rounded-lg">
            Phone verified! Continue registration.
          </div>
        )}
      </div>
    )}

    {/* Registration Step */}
    {otpVerified && (
      <form onSubmit={handleSubmit} className="mt-6 animate-slideUp space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Full Name */}
          <div>
            <label className="block mb-1 font-medium text-gray-700">Full Name</label>
            <input
              type="text"
              name="name"
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-400"
              value={form.name}
              onChange={handleChange}
              required
            />
          </div>

          {/* Email */}
          <div>
            <label className="block mb-1 font-medium text-gray-700">Email</label>
            <input
              type="email"
              name="email"
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-400"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>

          {/* Role */}
          <div>
            <label className="block mb-1 font-medium text-gray-700">Role</label>
            <select
              name="role"
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-400"
              value={form.role}
              onChange={handleRoleChange}
              required
            >
              <option value="student">Student</option>
              <option value="teacher">Teacher</option>
            </select>
          </div>

          {/* Password */}
          <div>
            <label className="block mb-1 font-medium text-gray-700">Password</label>
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-400"
              value={form.password}
              onChange={handleChange}
              required
              minLength={6}
            />
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block mb-1 font-medium text-gray-700">Confirm Password</label>
            <input
              type={showConfirmPassword ? "text" : "password"}
              name="confirmPassword"
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-400"
              value={form.confirmPassword}
              onChange={handleChange}
              required
              minLength={6}
            />
          </div>

          {/* University */}
          <div>
            <label className="block mb-1 font-medium text-gray-700">University</label>
            <select
              name="university"
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-400"
              value={form.university}
              onChange={handleChange}
              required
            >
              <option value="" disabled>Select University</option>
              {universities.map((u) => (
                <option key={u._id} value={u._id}>{u.name}</option>
              ))}
            </select>
          </div>

          {/* Field */}
          <div>
            <label className="block mb-1 font-medium text-gray-700">Field of Study</label>
            <input
              type="text"
              name="field"
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-400"
              value={form.field}
              onChange={handleChange}
              required
            />
          </div>

          {/* Semester */}
          <div>
            <label className="block mb-1 font-medium text-gray-700">Semester</label>
            <input
              type="text"
              name="semester"
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-400"
              value={form.semester}
              onChange={handleChange}
              required
            />
          </div>

          {/* Profile Image Upload */}
          <div className="col-span-2">
            <label className="block mb-1 font-medium text-gray-700">Profile Image (Optional)</label>
            <div className="flex items-center space-x-4">
              <input
                type="file"
                name="profileImage"
                accept="image/*"
                className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                onChange={handleChange}
              />
              {profilePreview && (
                <div className="flex-shrink-0">
                  <img 
                    src={profilePreview} 
                    alt="Profile Preview" 
                    className="w-16 h-16 rounded-full object-cover border-2 border-indigo-200"
                  />
                </div>
              )}
            </div>
            {profilePreview && (
              <p className="text-sm text-gray-500 mt-1">Image preview shown</p>
            )}
          </div>

          {/* Teacher Fields */}
          {form.role === "teacher" && (
            <>
              <div>
                <label className="block mb-1 font-medium text-gray-700">WhatsApp Number</label>
                <input
                  type="tel"
                  name="whatsapp"
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-400"
                  value={form.whatsapp}
                  onChange={handleChange}
                  required
                />
              </div>
              <div>
                <label className="block mb-1 font-medium text-gray-700">Subjects (comma separated)</label>
                <input
                  type="text"
                  name="subjects"
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-400"
                  value={form.subjects}
                  onChange={handleChange}
                  required
                />
              </div>
              <div>
                <label className="block mb-1 font-medium text-gray-700">Expertise (comma separated)</label>
                <input
                  type="text"
                  name="expertise"
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-400"
                  value={form.expertise}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="col-span-2">
                <label className="block mb-1 font-medium text-gray-700">Bio</label>
                <textarea
                  name="bio"
                  rows={3}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-400"
                  value={form.bio}
                  onChange={handleChange}
                  required
                ></textarea>
              </div>
            </>
          )}
        </div>

        {error && <div className="p-3 bg-red-100 text-red-700 rounded-lg">{error}</div>}
        {success && (
          <div className="p-3 bg-green-100 text-green-700 rounded-lg">
            Registration successful! Redirecting...
          </div>
        )}

        <button
          type="submit"
          className="w-full py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
          disabled={loading}
        >
          {loading ? "Registering..." : "Sign Up"}
        </button>
      </form>
    )}

    <div className="text-center mt-4">
      <a href="/login" className="text-indigo-600 hover:underline">
        Already have an account? Login
      </a>
    </div>
  </div>
</div>



  //   <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
  //     <Helmet>
  //       <title>Register | SSUET Notes Platform</title>
  //       <meta name="description" content="Register as a student or teacher on the SSUET Notes Platform. Access, upload, and manage university notes and study materials." />
  //       <meta name="keywords" content="register, signup, student, teacher, SSUET, notes platform, educational platform, dashboard, university" />
  //       <meta property="og:title" content="Register | SSUET Notes Platform" />
  //       <meta property="og:description" content="Register as a student or teacher on the SSUET Notes Platform. Access, upload, and manage university notes and study materials." />
  //       <meta property="og:type" content="website" />
  //       <meta property="og:url" content="https://ssuetnotes.com/register" />
  //       <meta property="og:site_name" content="SSUET Notes Platform" />
  //       <meta property="og:image" content="https://ssuetnotes.com/og-image-register.png" />
  //       <meta name="twitter:card" content="summary_large_image" />
  //       <meta name="twitter:title" content="Register | SSUET Notes Platform" />
  //       <meta name="twitter:description" content="Register as a student or teacher on the SSUET Notes Platform. Access, upload, and manage university notes and study materials." />
  //       <meta name="twitter:image" content="https://ssuetnotes.com/og-image-register.png" />
  //       <meta name="robots" content="index, follow" />
  //       <link rel="canonical" href="https://ssuetnotes.com/register" />
  //     </Helmet>
  //     <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-xl">
  //       <h2 className="text-2xl font-bold mb-6 text-center">Register</h2>
  //       <form onSubmit={handleSubmit}>
  //         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
  //           <div>
  //             <label className="block mb-1 font-medium">Full Name</label>
  //             <input type="text" name="name" className="w-full border rounded px-3 py-2" value={form.name} onChange={handleChange} required />
  //           </div>
  //           <div>
  //             <label className="block mb-1 font-medium">Email address</label>
  //             <input type="email" name="email" className="w-full border rounded px-3 py-2" value={form.email} onChange={handleChange} required />
  //           </div>
  //           <div>
  //             <label className="block mb-1 font-medium">Phone Number</label>
  //             <input type="tel" name="phone" className="w-full border rounded px-3 py-2" value={form.phone} onChange={handleChange} required />
  //           </div>
  //           <div>
  //             <label className="block mb-1 font-medium">Role</label>
  //             <select name="role" className="w-full border rounded px-3 py-2" value={form.role} onChange={handleRoleChange} required>
  //               <option value="student">Student</option>
  //               <option value="teacher">Teacher</option>
  //             </select>
  //           </div>
  //           <div>
  //             <label className="block mb-1 font-medium">Password</label>
  //             <div className="relative">
  //               <input type={showPassword ? 'text' : 'password'} name="password" className="w-full border rounded px-3 py-2 pr-10" value={form.password} onChange={handleChange} required minLength={6} />
  //               <button type="button" className="absolute right-2 top-2 text-gray-500" onClick={() => setShowPassword(v => !v)} tabIndex={-1}>{showPassword ? '🙈' : '👁️'}</button>
  //             </div>
  //           </div>
  //           <div>
  //             <label className="block mb-1 font-medium">Confirm Password</label>
  //             <div className="relative">
  //               <input type={showConfirmPassword ? 'text' : 'password'} name="confirmPassword" className="w-full border rounded px-3 py-2 pr-10" value={form.confirmPassword} onChange={handleChange} required minLength={6} />
  //               <button type="button" className="absolute right-2 top-2 text-gray-500" onClick={() => setShowConfirmPassword(v => !v)} tabIndex={-1}>{showConfirmPassword ? '🙈' : '👁️'}</button>
  //             </div>
  //           </div>
  //           <div>
  //             <label className="block mb-1 font-medium">University</label>
  //             <select name="university" className="w-full border rounded px-3 py-2" value={form.university} onChange={handleChange} required>
  //               <option value="" disabled>Select University</option>
  //               {universities.map(u => <option key={u._id} value={u._id}>{u.name}</option>)}
  //             </select>
  //           </div>
  //           <div>
  //             <label className="block mb-1 font-medium">Field of Study</label>
  //             <input type="text" name="field" className="w-full border rounded px-3 py-2" value={form.field} onChange={handleChange} required />
  //           </div>
  //           <div>
  //             <label className="block mb-1 font-medium">Semester</label>
  //             <input type="text" name="semester" className="w-full border rounded px-3 py-2" value={form.semester} onChange={handleChange} required />
  //           </div>
  //           {/* Profile Image Upload */}
  //           <div>
  //             <label className="block mb-1 font-medium">Profile Image (Optional)</label>
  //             <input type="file" name="profileImage" accept="image/*" className="w-full border rounded px-3 py-2" onChange={handleChange} />
  //             {profilePreview && <img src={profilePreview} alt="Preview" className="mt-2 rounded w-24 h-24 object-cover" />}
  //           </div>
  //           {/* Teacher fields */}
  //           {form.role === 'teacher' && <>
  //             <div>
  //               <label className="block mb-1 font-medium">WhatsApp Number</label>
  //               <input type="tel" name="whatsapp" className="w-full border rounded px-3 py-2" value={form.whatsapp} onChange={handleChange} />
  //             </div>
  //             <div>
  //               <label className="block mb-1 font-medium">Subjects (comma separated)</label>
  //               <input type="text" name="subjects" className="w-full border rounded px-3 py-2" value={form.subjects} onChange={handleChange} required={form.role === 'teacher'} />
  //             </div>
  //             <div>
  //               <label className="block mb-1 font-medium">Expertise (comma separated)</label>
  //               <input type="text" name="expertise" className="w-full border rounded px-3 py-2" value={form.expertise} onChange={handleChange} required={form.role === 'teacher'} />
  //             </div>
  //             <div className="md:col-span-2">
  //               <label className="block mb-1 font-medium">Bio</label>
  //               <textarea name="bio" className="w-full border rounded px-3 py-2" rows={3} value={form.bio} onChange={handleChange} required={form.role === 'teacher'}></textarea>
  //             </div>
  //           </>}
  //         </div>
  //         {error && <div className="mt-4 p-3 bg-red-100 text-red-700 rounded">{error}</div>}
  //         {success && <div className="mt-4 p-3 bg-green-100 text-green-700 rounded">Registration successful! Redirecting to login...</div>}
  //         <button type="submit" className="btn btn-primary w-full mt-6" disabled={loading}>{loading ? 'Registering...' : 'Sign Up'}</button>
  //       </form>
  //       <div className="text-center mt-3">
  //         <a href="/login" className="text-blue-600 hover:underline">Already have an account? Login</a>
  //       </div>
  //     </div>
  // </div>
);
};

export default Register; 