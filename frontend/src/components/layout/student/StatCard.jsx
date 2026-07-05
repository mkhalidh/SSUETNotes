import React from 'react';
import { ArrowUpRightIcon, ArrowTrendingUpIcon } from '@heroicons/react/24/outline';

const HERO_GRADIENT = 'linear-gradient(135deg, #0B4A32 0%, #14804A 55%, #1C9C5C 100%)';

const StatCard = ({ title, value, hero = false, trend = 'Available now', trendUp = true }) => (
  <div
    className={`relative rounded-[24px] p-6 min-h-[170px] flex flex-col justify-between transition-shadow hover:shadow-[var(--sd-shadow-lg)] ${
      hero
        ? 'text-white border-0 shadow-[var(--sd-shadow)]'
        : 'bg-[var(--sd-card-bg)] text-[var(--sd-text-primary)] border border-[var(--sd-border)] shadow-[var(--sd-shadow)]'
    }`}
    style={hero ? { background: HERO_GRADIENT } : undefined}
  >
    <div className="flex items-start justify-between gap-3">
      <p className={`text-sm font-semibold ${hero ? 'text-white/90' : 'text-[var(--sd-text-secondary)]'}`}>
        {title}
      </p>
      <button
        type="button"
        className={`w-9 h-9 flex-shrink-0 flex items-center justify-center rounded-full border transition-colors ${
          hero
            ? 'border-white/25 bg-white/20 hover:bg-white/30 text-white backdrop-blur-sm'
            : 'border-[var(--sd-border)] bg-[var(--sd-card-bg)] hover:bg-[var(--sd-nav-hover)] text-[var(--sd-text-secondary)]'
        }`}
        aria-label={`View ${title}`}
      >
        <ArrowUpRightIcon className="w-4 h-4" strokeWidth={2} />
      </button>
    </div>

    <p
      className={`text-[72px] font-extrabold leading-[0.95] tracking-tight mt-4 ${
        hero ? 'text-white' : 'text-[var(--sd-text-primary)]'
      }`}
    >
      {value}
    </p>

    <div
      className={`inline-flex items-center gap-2 mt-5 self-start px-3 py-1.5 rounded-full text-xs font-medium ${
        hero
          ? 'bg-white/20 text-white border border-white/15'
          : trendUp
            ? 'bg-[var(--sd-badge-success-bg)] text-[var(--sd-badge-success-text)]'
            : 'bg-[var(--sd-badge-warning-bg)] text-[var(--sd-badge-warning-text)]'
      }`}
    >
      {trendUp && (
        <span
          className={`w-5 h-5 rounded-full flex items-center justify-center ${
            hero ? 'bg-white/25' : 'bg-[var(--sd-badge-success-text)]/15'
          }`}
        >
          <ArrowTrendingUpIcon
            className={`w-3 h-3 ${hero ? 'text-white' : 'text-[var(--sd-badge-success-text)]'}`}
          />
        </span>
      )}
      <span>{trend}</span>
    </div>
  </div>
);

export default StatCard;
