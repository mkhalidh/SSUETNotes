import React from 'react';
import { DocumentTextIcon, EyeIcon, ArrowDownTrayIcon } from '@heroicons/react/24/outline';

const TeacherDashboardOverview = ({ stats, loading, error, recentContent }) => (
  <section>
    <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-8">
      <h2 className="text-3xl font-bold text-gray-800 mb-4 md:mb-0">Dashboard Overview</h2>
    </div>
    {loading ? (
      <div>Loading dashboard data...</div>
    ) : error ? (
      <div className="text-red-600">{error}</div>
    ) : stats ? (
      <>
        {/* Dashboard Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <div className="bg-gradient-to-tr from-[#198754] to-[#20c997] rounded-2xl shadow-lg p-6 flex flex-col justify-between items-center h-48">
            <div className="flex flex-col items-center justify-center flex-1">
              <DocumentTextIcon className="w-12 h-12 text-white bg-[#20c997] rounded-full p-2 mb-2" />
              <span className="text-white text-lg font-semibold text-center">Total Content</span>
            </div>
            <div className="text-6xl font-extrabold text-white text-center">{stats.totalContent}</div>
          </div>
          <div className="bg-gradient-to-tr from-[#0d6efd] to-[#6f42c1] rounded-2xl shadow-lg p-6 flex flex-col justify-between items-center h-48">
            <div className="flex flex-col items-center justify-center flex-1">
              <EyeIcon className="w-12 h-12 text-white bg-[#6f42c1] rounded-full p-2 mb-2" />
              <span className="text-white text-lg font-semibold text-center">Content Views</span>
            </div>
            <div className="text-6xl font-extrabold text-white text-center">{stats.contentViews}</div>
          </div>
          <div className="bg-gradient-to-tr from-[#fd7e14] to-[#e83e8c] rounded-2xl shadow-lg p-6 flex flex-col justify-between items-center h-48">
            <div className="flex flex-col items-center justify-center flex-1">
              <ArrowDownTrayIcon className="w-12 h-12 text-white bg-[#e83e8c] rounded-full p-2 mb-2" />
              <span className="text-white text-lg font-semibold text-center">Student Interactions</span>
            </div>
            <div className="text-6xl font-extrabold text-white text-center">{stats.studentInteractions}</div>
          </div>
        </div>
        {/* Recent Activity */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h3 className="font-semibold mb-4 text-gray-800">Recent Activity</h3>
          {recentContent.length === 0 ? (
            <div className="text-gray-500 text-center">No recent activity</div>
          ) : (
            <div className="space-y-4">
              {recentContent.map((content) => (
                <div key={content._id} className="flex items-center gap-4 p-4 border rounded-lg">
                  <div className="flex-shrink-0">
                    {content.fileType.includes('video') ? (
                      <svg className="w-8 h-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                    ) : (
                      <DocumentTextIcon className="w-8 h-8 text-green-500" />
                    )}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-800">{content.title}</h4>
                    <p className="text-sm text-gray-600">
                      {content.subject} | Views: {content.viewCount || 0} | Downloads: {content.downloadCount || 0}
                    </p>
                  </div>
                  <div>
                    <a
                      href={content.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600 transition-colors"
                    >
                      View
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </>
    ) : null}
  </section>
);

export default TeacherDashboardOverview;