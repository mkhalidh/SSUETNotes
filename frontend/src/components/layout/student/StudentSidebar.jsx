import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ChartBarIcon, BookOpenIcon, AcademicCapIcon, ArrowDownTrayIcon, UserIcon, StarIcon } from '@heroicons/react/24/outline';

const sections = [
  { key: 'dashboard', label: 'Dashboard Overview', icon: <ChartBarIcon className="w-5 h-5 mr-2" /> },
  { key: 'notes', label: 'Notes', icon: <BookOpenIcon className="w-5 h-5 mr-2" /> },
  { key: 'videos', label: 'Videos', icon: <AcademicCapIcon className="w-5 h-5 mr-2" /> },
  { key: 'saved', label: 'Saved Content', icon: <ArrowDownTrayIcon className="w-5 h-5 mr-2" /> },
  { key: 'payment', label: 'Payment Verification', icon: <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg> },
  { key: 'profile', label: 'My Profile', icon: <UserIcon className="w-5 h-5 mr-2" /> },
  { key: 'feedback', label: 'Feedback', icon: <StarIcon className="w-5 h-5 mr-2" /> },
];

const StudentSidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  return (
    <aside className="w-72 bg-[#111111] rounded-xl border-r border-[#404040] flex flex-col py-8 px-6 min-h-full">
      <div className="flex items-center gap-3 mb-10">
        <span className="bg-[#343434] p-2 rounded-xl">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2a4 4 0 018 0v2M5 10V6a4 4 0 014-4h6a4 4 0 014 4v4M5 10v10a2 2 0 002 2h10a2 2 0 002-2V10M5 10h14" /></svg>
        </span>
        <span className="text-xl font-bold text-white">SSUET Notes Student</span>
      </div>
      <nav className="flex flex-col gap-4">
        {sections.map((section) => (
          <button
            key={section.key}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg text-lg font-medium transition-all ${location.pathname === `/student${section.key === 'dashboard' ? '' : '/' + section.key}` ? 'bg-[#343434] text-white' : 'text-[#a0a0a0] hover:bg-[#333333]'}`}
            onClick={() => navigate(`/student${section.key === 'dashboard' ? '' : '/' + section.key}`)}
          >
            {section.icon}
            {section.label}
          </button>
        ))}
      </nav>
    </aside>
  );
};

export default StudentSidebar;