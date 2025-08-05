import React from 'react';
import { ArrowLeftOnRectangleIcon } from '@heroicons/react/24/outline';

const AdminSidebar = ({ sections, activeSection, setActiveSection, onLogout }) => (
  <aside className="w-72 bg-white shadow-lg rounded-r-3xl flex flex-col py-8 px-6 min-h-full">
    <div className="flex items-center gap-3 mb-10">
      <span className="bg-[#6c63ff] p-2 rounded-xl">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2a4 4 0 018 0v2M5 10V6a4 4 0 014-4h6a4 4 0 014 4v4M5 10v10a2 2 0 002 2h10a2 2 0 002-2V10M5 10h14" /></svg>
      </span>
      <span className="text-xl font-bold text-[#6c63ff]">SSUET Notes Admin</span>
    </div>
    <nav className="flex flex-col gap-2 flex-1">
      {sections.map((section) => (
        <button
          key={section.key}
          className={`flex items-center gap-3 px-4 py-3 rounded-lg text-lg font-medium transition-all ${activeSection === section.key ? 'bg-[#ecebfc] text-[#6c63ff]' : 'text-gray-700 hover:bg-[#f0f0f7]'}`}
          onClick={() => setActiveSection(section.key)}
        >
          {section.icon}
          {section.label}
        </button>
      ))}
    </nav>
    <button className="flex items-center gap-3 px-4 py-3 rounded-lg text-lg font-medium text-red-600 hover:bg-red-50 mt-8" onClick={onLogout}>
      <ArrowLeftOnRectangleIcon className="w-5 h-5" /> Logout
    </button>
  </aside>
);

export default AdminSidebar;