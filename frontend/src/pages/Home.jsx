import React from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import {
  AcademicCapIcon,
  UserGroupIcon,
  DocumentTextIcon,
  ChartBarIcon,
  ArrowRightIcon,
  BookOpenIcon,
  VideoCameraIcon,
  GlobeAltIcon
} from '@heroicons/react/24/outline';

const Home = () => (
  <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
    <Helmet>
      <title>SSUET Notes Platform - Educational Resources for Students and Teachers</title>
      <meta name="description" content="SSUET Notes Platform provides comprehensive educational resources, study materials, and content management for students and teachers. Access notes, videos, and learning materials." />
      <meta name="keywords" content="SSUET, notes, educational platform, study materials, student resources, teacher dashboard, Pakistan, university notes, learning platform" />
      <meta property="og:title" content="SSUET Notes Platform - Educational Resources" />
      <meta property="og:description" content="Comprehensive educational platform for students and teachers with study materials, notes, and learning resources." />
      <meta property="og:type" content="website" />
      <meta property="og:url" content="https://ssuetnotes.com" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content="SSUET Notes Platform" />
      <meta name="twitter:description" content="Educational resources and study materials for students and teachers." />
      <link rel="canonical" href="https://ssuetnotes.com" />
    </Helmet>

    {/* Header */}
    <header className="bg-white shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-6">
          <div className="flex items-center">
            <AcademicCapIcon className="h-8 w-8 text-blue-600 mr-3" />
            <h1 className="text-2xl font-bold text-gray-900">SSUET Notes Platform</h1>
          </div>
          <div className="flex space-x-4">
            <Link to="/login" className="text-gray-600 hover:text-blue-600 transition-colors">Login</Link>
            <Link to="/register" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">Register</Link>
          </div>
        </div>
      </div>
    </header>

    {/* Hero Section */}
    <section className="py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto text-center">
        <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
          Welcome to{' '}
          <span className="text-blue-600">SSUET Notes</span>
        </h1>
        <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
          Your comprehensive educational platform for accessing study materials, notes, videos, and learning resources. 
          Designed for students and teachers to enhance the learning experience.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link 
            to="/register" 
            className="bg-blue-600 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center"
          >
            Get Started
            <ArrowRightIcon className="ml-2 h-5 w-5" />
          </Link>
          <Link 
            to="/login" 
            className="border border-blue-600 text-blue-600 px-8 py-3 rounded-lg text-lg font-semibold hover:bg-blue-50 transition-colors"
          >
            Sign In
          </Link>
        </div>
      </div>
    </section>

    {/* Features Section */}
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Platform Features</h2>
          <p className="text-lg text-gray-600">Everything you need for effective learning and teaching</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="text-center">
            <div className="bg-blue-100 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
              <DocumentTextIcon className="h-8 w-8 text-blue-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Study Materials</h3>
            <p className="text-gray-600">Access comprehensive notes, PDFs, and study resources</p>
          </div>
          
          <div className="text-center">
            <div className="bg-green-100 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
              <VideoCameraIcon className="h-8 w-8 text-green-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Video Content</h3>
            <p className="text-gray-600">Watch educational videos and tutorials</p>
          </div>
          
          <div className="text-center">
            <div className="bg-purple-100 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
              <UserGroupIcon className="h-8 w-8 text-purple-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Teacher Dashboard</h3>
            <p className="text-gray-600">Upload and manage educational content</p>
          </div>
          
          <div className="text-center">
            <div className="bg-orange-100 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
              <ChartBarIcon className="h-8 w-8 text-orange-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Analytics</h3>
            <p className="text-gray-600">Track progress and engagement metrics</p>
          </div>
        </div>
      </div>
    </section>

    {/* User Types Section */}
    <section className="py-16 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Choose Your Role</h2>
          <p className="text-lg text-gray-600">Access the platform based on your role</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Student Card */}
          <div className="bg-white rounded-2xl shadow-lg p-8 text-center hover:shadow-xl transition-shadow">
            <div className="bg-blue-100 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
              <BookOpenIcon className="h-8 w-8 text-blue-600" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Student</h3>
            <p className="text-gray-600 mb-6">
              Access study materials, notes, and educational content. Track your learning progress and download resources.
            </p>
            <Link 
              to="/student" 
              className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors inline-flex items-center"
            >
              Student Dashboard
              <ArrowRightIcon className="ml-2 h-4 w-4" />
            </Link>
          </div>
          
          {/* Teacher Card */}
          <div className="bg-white rounded-2xl shadow-lg p-8 text-center hover:shadow-xl transition-shadow">
            <div className="bg-green-100 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
              <AcademicCapIcon className="h-8 w-8 text-green-600" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Teacher</h3>
            <p className="text-gray-600 mb-6">
              Upload educational content, manage your materials, and track student engagement with your resources.
            </p>
            <Link 
              to="/teacher" 
              className="bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors inline-flex items-center"
            >
              Teacher Dashboard
              <ArrowRightIcon className="ml-2 h-4 w-4" />
            </Link>
          </div>
          
          {/* Admin Card */}
          <div className="bg-white rounded-2xl shadow-lg p-8 text-center hover:shadow-xl transition-shadow">
            <div className="bg-purple-100 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
              <GlobeAltIcon className="h-8 w-8 text-purple-600" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Admin</h3>
            <p className="text-gray-600 mb-6">
              Manage users, content, and platform settings. Monitor system analytics and user activities.
            </p>
            <Link 
              to="/admin" 
              className="bg-purple-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-purple-700 transition-colors inline-flex items-center"
            >
              Admin Panel
              <ArrowRightIcon className="ml-2 h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>

    {/* Footer */}
    <footer className="bg-gray-900 text-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h3 className="text-2xl font-bold mb-4">SSUET Notes Platform</h3>
          <p className="text-gray-400 mb-6">
            Empowering education through technology and collaboration
          </p>
          <div className="flex justify-center space-x-6">
            <Link to="/login" className="text-gray-400 hover:text-white transition-colors">Login</Link>
            <Link to="/register" className="text-gray-400 hover:text-white transition-colors">Register</Link>
            <span className="text-gray-600">|</span>
            <span className="text-gray-400">© 2024 SSUET Notes Platform</span>
          </div>
        </div>
    </div>
    </footer>
  </div>
);

export default Home; 