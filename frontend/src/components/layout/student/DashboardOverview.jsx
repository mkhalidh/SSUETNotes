import React from 'react';
import { StarIcon } from '@heroicons/react/24/outline';
import Loader from '../../student/Loader/CustomLoader';
import StudentSectionHeader from './StudentSectionHeader';
import StatCard from './StatCard';
import { ChartBarIcon } from '@heroicons/react/24/outline';

const DashboardOverview = ({ stats, loading, error, featuredNotes, recentContent }) => (
  <section>
    <StudentSectionHeader
      title="Dashboard Overview"
      subtitle="Plan, prioritize, and accomplish your study tasks with ease."
      icon={ChartBarIcon}
    />

    {loading ? (
      <Loader fullScreen text="Fetching data..." />
    ) : error ? (
      <div className="text-red-600 dark-card p-6">{error}</div>
    ) : stats ? (
      <>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <StatCard
            title="Notes Available"
            value={stats.notes}
            hero
            trend="Study materials ready"
            trendUp
          />
          <StatCard
            title="Videos Available"
            value={stats.videos}
            trend="Lectures uploaded"
            trendUp
          />
          <StatCard
            title="Saved Items"
            value={stats.saved}
            trend={stats.saved > 0 ? 'In your library' : 'Nothing saved yet'}
            trendUp={stats.saved > 0}
          />
        </div>

        <div className="mb-10">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-xl font-extrabold text-[var(--sd-text-primary)] tracking-tight flex items-center gap-2">
              <StarIcon className="w-6 h-6 text-amber-400" />
              Featured Notes
            </h3>
          </div>
          {featuredNotes.length === 0 ? (
            <div className="dark-card text-[var(--sd-text-secondary)] text-center py-12">
              No featured notes at the moment.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredNotes.map((note) => (
                <div key={note._id} className="dark-card p-6 flex flex-col h-full hover:shadow-[var(--sd-shadow-lg)] transition-shadow">
                  <div className="flex items-center gap-2 mb-2">
                    <StarIcon className="w-6 h-6 text-amber-400" />
                    <span className="font-bold text-lg text-[var(--sd-text-primary)]">{note.customTitle || note.title}</span>
                  </div>
                  <div className="text-[var(--sd-text-secondary)] mb-2 text-sm">{note.customDescription || note.description}</div>
                  <div className="text-sm text-[var(--sd-text-secondary)] mb-1">Technology: <span className="font-semibold text-[var(--sd-text-primary)]">{note.subject}</span></div>
                  <div className="text-sm text-[var(--sd-text-secondary)] mb-1">Semester: <span className="font-semibold text-[var(--sd-text-primary)]">{note.semester}</span></div>
                  <div className="text-sm text-[var(--sd-text-secondary)] mb-1">Teacher: <span className="font-semibold text-[var(--sd-text-primary)]">{note.teacherName}</span></div>
                  <div className="text-sm text-[var(--sd-text-secondary)] mb-1">University: <span className="font-semibold text-[var(--sd-text-primary)]">{note.university}</span></div>
                  <span className="inline-flex self-start mt-2 mb-3 px-3 py-1 rounded-full text-xs font-medium bg-[var(--sd-badge-warning-bg)] text-[var(--sd-badge-warning-text)]">
                    Featured
                  </span>
                  <a
                    href={note.fileUrl || '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-auto sd-btn-primary text-center"
                  >
                    View Note
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="dark-card p-6 lg:p-8">
          <h3 className="font-extrabold text-lg mb-5 text-[var(--sd-text-primary)] tracking-tight">Recent Content</h3>
          {recentContent.length === 0 ? (
            <div className="text-[var(--sd-text-secondary)] text-center py-8">No recent content available</div>
          ) : (
            <div className="space-y-3">
              {recentContent.map((content) => (
                <div
                  key={content._id}
                  className="flex items-center gap-4 p-4 border border-[var(--sd-border)] rounded-[20px] bg-[var(--sd-bg)] hover:shadow-[var(--sd-shadow)] transition-shadow"
                >
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-[var(--sd-accent-muted)] flex items-center justify-center">
                    {content.fileType.includes('video') ? (
                      <span className="sd-badge sd-badge-warning text-[10px] px-2 py-0.5">Video</span>
                    ) : (
                      <span className="sd-badge sd-badge-success text-[10px] px-2 py-0.5">Note</span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-[var(--sd-text-primary)] truncate">{content.title}</h4>
                    <p className="text-sm text-[var(--sd-text-secondary)]">
                      {content.subject} · Views: {content.viewCount || 0} · Downloads: {content.downloadCount || 0}
                    </p>
                  </div>
                  <a href={content.fileUrl} target="_blank" rel="noopener noreferrer" className="sd-btn-primary text-sm py-2 px-5 flex-shrink-0">
                    View
                  </a>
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
