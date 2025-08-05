import React from 'react';

const TeacherSidebar = ({ sections, activeSection, setActiveSection }) => (
  <aside className="w-72 bg-white shadow-lg rounded-r-3xl flex flex-col py-8 px-6 min-h-full">
    <div className="flex items-center gap-3 mb-10">
      <span className="bg-[#198754] p-2 rounded-xl">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
        </svg>
      </span>
      <span className="text-xl font-bold text-[#198754]">Teacher Portal</span>
    </div>
    <nav className="flex flex-col gap-2">
      {sections.map((section) => (
        <button
          key={section.key}
          className={`flex items-center gap-3 px-4 py-3 rounded-lg text-lg font-medium transition-all ${activeSection === section.key ? 'bg-[#e8f5e8] text-[#198754]' : 'text-gray-700 hover:bg-[#f0f0f7]'}`}
          onClick={() => setActiveSection(section.key)}
        >
          {section.icon}
          {section.label}
        </button>
      ))}
    </nav>
  </aside>
);

export default TeacherSidebar;