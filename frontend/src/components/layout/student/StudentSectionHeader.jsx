import React from 'react';

const StudentSectionHeader = ({ title, subtitle, icon: Icon, action }) => (
  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
    <div>
      <div className="flex items-center gap-3">
        {Icon && (
          <span className="flex items-center justify-center w-11 h-11 rounded-full bg-[var(--sd-accent-muted)]">
            <Icon className="w-5 h-5 text-[var(--sd-accent)]" />
          </span>
        )}
        <h2 className="text-2xl lg:text-[32px] font-extrabold text-[var(--sd-text-primary)] tracking-tight leading-tight">
          {title}
        </h2>
      </div>
      {subtitle && (
        <p className="mt-1.5 text-sm text-[var(--sd-text-secondary)] ml-[56px]">{subtitle}</p>
      )}
    </div>
    {action && <div className="flex-shrink-0">{action}</div>}
  </div>
);

export default StudentSectionHeader;
