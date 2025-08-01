import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import ProtectedRoute from './routes/ProtectedRoute';
import RoleBasedRoute from './routes/RoleBasedRoute';
import { loadUser } from './redux/slices/authSlice';
import { Toaster } from 'react-hot-toast';
import InactivityLogout from './components/InactivityLogout';

// Lazy load pages
const Home = lazy(() => import('./pages/Home'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const StudentDashboard = lazy(() => import('./pages/StudentDashboard'));
const TeacherDashboard = lazy(() => import('./pages/TeacherDashboard'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const NotFound = lazy(() => import('./pages/NotFound'));
const AdminRegister = lazy(() => import('./pages/AdminRegister'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const PaymentProof = lazy(() => import('./pages/PaymentProof'));

function App() {
  const dispatch = useDispatch();
  const { user, token, loading } = useSelector((state) => state.auth);

  useEffect(() => {
    if (token && !user) {
      dispatch(loadUser());
    }
  }, [token, user, dispatch]);

  if (token && !user && loading) {
    return <div className="flex items-center justify-center h-screen">Loading user...</div>;
  }

  return (
    <Router>
      <InactivityLogout />
      <Suspense fallback={<div className="flex items-center justify-center h-screen">Loading...</div>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
          <Route path="/admin-register" element={<AdminRegister />} />
          {/* Protected and role-based routes */}
          <Route element={<ProtectedRoute />}>
            <Route path="/student/*" element={
              <RoleBasedRoute role="student">
                <StudentDashboard />
              </RoleBasedRoute>
            } />
            <Route path="/teacher" element={
              <RoleBasedRoute role="teacher">
                <TeacherDashboard />
              </RoleBasedRoute>
            } />
            <Route path="/admin" element={
              <RoleBasedRoute role="admin">
                <AdminDashboard />
              </RoleBasedRoute>
            } />
            <Route path="/payment-proof" element={<PaymentProof />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
        <Toaster position="top-right" />
      </Suspense>
    </Router>
  );
}

export default App; 