import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import ProtectedRoute from './routes/ProtectedRoute';
import RoleBasedRoute from './routes/RoleBasedRoute';
import { loadUser } from './redux/slices/authSlice';
import { Toaster } from 'react-hot-toast';
import InactivityLogout from './components/InactivityLogout';
import LenisScrollProvider from './Lenis';

// Lazy load pages
const HomeLayout = lazy(() => import('./pages/homelayout/HomeLayout'));
const Login = lazy(() => import('./pages/auth/Login'));
const Register = lazy(() => import('./pages/auth/Register'));
const StudentDashboard = lazy(() => import('./pages/dashboard/StudentDashboard'));
const TeacherDashboard = lazy(() => import('./pages/dashboard/TeacherDashboard'));
const AdminDashboard = lazy(() => import('./pages/dashboard/AdminDashboard'));
const NotFound = lazy(() => import('./pages/NotFound'));
const AdminRegister = lazy(() => import('./pages/auth/AdminRegister'));
const ResetPassword = lazy(() => import('./pages/auth/ResetPassword'));
// const PaymentProof = lazy(() => import('./pages/PaymentProof'));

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
    <LenisScrollProvider>
      <Router>
        <InactivityLogout />
        <Suspense fallback={<div className="flex items-center justify-center h-screen">Loading...</div>}>
          <Routes>
            <Route path="/" element={<HomeLayout />} />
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
             
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
          <Toaster position="top-right" />
        </Suspense>
      </Router>
    </LenisScrollProvider>
  );
}

export default App; 