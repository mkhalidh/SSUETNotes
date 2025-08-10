import React from 'react';
import { BookOpenIcon, AcademicCapIcon, ArrowDownTrayIcon, StarIcon } from '@heroicons/react/24/outline';
import Loader from '../../student/Loader/CustomLoader';

const DashboardOverview = ({ stats, loading, error, featuredNotes, recentContent }) => (
  <section>
    <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-8">
      <h2 className="text-3xl font-bold text-white mb-4 md:mb-0 circle">Dashboard Overview</h2>
    </div>
    {loading ? (
         <Loader fullScreen text="fetching data..." />
    ) : error ? (
      <div className="text-red-400">{error}</div>
    ) : stats ? (
      <>
        {/* Dashboard Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <div className="dark-card p-6 flex flex-col justify-between items-center h-48">
            <div className="flex flex-col items-center justify-center flex-1">
              <BookOpenIcon className="w-12 h-12 text-[#3b82f6] bg-[#3b82f6]/10 rounded-full p-2 mb-2" />
              <span className="text-white text-lg font-semibold text-center">Notes Available</span>
            </div>
            <div className="text-6xl font-extrabold text-[#3b82f6] text-center">{stats.notes}</div>
          </div>
          <div className="dark-card p-6 flex flex-col justify-between items-center h-48">
            <div className="flex flex-col items-center justify-center flex-1">
              <AcademicCapIcon className="w-12 h-12 text-[#10b981] bg-[#10b981]/10 rounded-full p-2 mb-2" />
              <span className="text-white text-lg font-semibold text-center">Videos Available</span>
            </div>
            <div className="text-6xl font-extrabold text-[#10b981] text-center">{stats.videos}</div>
          </div>
          <div className="dark-card p-6 flex flex-col justify-between items-center h-48">
            <div className="flex flex-col items-center justify-center flex-1">
              <ArrowDownTrayIcon className="w-12 h-12 text-[#f59e0b] bg-[#f59e0b]/10 rounded-full p-2 mb-2" />
              <span className="text-white text-lg font-semibold text-center">Saved Items</span>
            </div>
            <div className="text-6xl font-extrabold text-[#f59e0b] text-center">{stats.saved}</div>
          </div>
        </div>
        {/* Featured Section */}
        <div className="mb-10">
          <h3 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
            <StarIcon className="w-7 h-7 text-yellow-400" />
            Featured Notes
          </h3>
          {featuredNotes.length === 0 ? (
            <div className="text-[#a0a0a0] text-center py-8">No featured notes at the moment.</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredNotes.map(note => (
                <div key={note._id} className="dark-card p-6 flex flex-col h-full hover:shadow-xl transition-shadow">
                  <div className="flex items-center gap-2 mb-2">
                    <StarIcon className="w-6 h-6 text-yellow-400" />
                    <span className="font-semibold text-lg text-white">{note.customTitle || note.title}</span>
                  </div>
                  <div className="text-[#a0a0a0] mb-2">{note.customDescription || note.description}</div>
                  <div className="text-sm text-[#a0a0a0] mb-1">Technology: <span className="font-medium text-white">{note.subject}</span></div>
                  <div className="text-sm text-[#a0a0a0] mb-1">Semester: <span className="font-medium text-white">{note.semester}</span></div>
                  <div className="text-sm text-[#a0a0a0] mb-1">Teacher: <span className="font-medium text-white">{note.teacherName}</span></div>
                  <div className="text-sm text-[#a0a0a0] mb-1">University: <span className="font-medium text-white">{note.university}</span></div>
                  <div className="text-xs text-[#666666] mb-2">{note.featureStartDate ? `Featured: ${new Date(note.featureStartDate).toLocaleDateString()} - ${note.featureEndDate ? new Date(note.featureEndDate).toLocaleDateString() : ''}` : ''}</div>
                  <a
                    href={note.fileUrl || '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-auto inline-block px-4 py-2 bg-yellow-400 text-white rounded-lg font-semibold shadow hover:bg-yellow-500 transition-colors text-center"
                  >
                    View Note
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>
        {/* Recent Content */}
        <div className="dark-card p-6">
          <h3 className="font-semibold mb-4 text-white">Recent Content</h3>
          {recentContent.length === 0 ? (
            <div className="text-[#a0a0a0] text-center">No recent content available</div>
          ) : (
            <div className="space-y-4">
              {recentContent.map((content) => (
                <div key={content._id} className="flex items-center gap-4 p-4 border border-[#404040] rounded-lg bg-[#333333]">
                  <div className="flex-shrink-0">
                    {content.fileType.includes('video') ? (
                      <svg className="w-8 h-8 text-[#3b82f6]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                    ) : (
                      <BookOpenIcon className="w-8 h-8 text-[#10b981]" />
                    )}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-white">{content.title}</h4>
                    <p className="text-sm text-[#a0a0a0]">
                      {content.subject} | Views: {content.viewCount || 0} | Downloads: {content.downloadCount || 0}
                    </p>
                  </div>
                  <div>
                    <a
                      href={content.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1 bg-[#3b82f6] text-white rounded text-sm hover:bg-[#2563eb] transition-colors"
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

export default DashboardOverview;