import React, { useState } from 'react';
import {
  BellIcon,
  UserIcon,
  MagnifyingGlassIcon,
  Bars3Icon,
  XMarkIcon,
  SunIcon,
  MoonIcon,
} from '@heroicons/react/24/outline';
import { useNavigate, useLocation } from 'react-router-dom';
import NotificationsDropdown from './NotificationsDropdown';
import SubscriptionStatus from '../../student/subscriptions/SubscriptionStatus';
import { useTheme } from '../../../context/ThemeContext';

const StudentTopBar = ({
  user,
  unreadCount,
  onNotifClick,
  showNotifDropdown,
  notifDropdownRef,
  notifDropdownLoading,
  recentNotifications,
  currentUserId,
  handleMarkAsRead,
  setSelectedNotification,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/student/notes?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const profileImg = user?.profileImageUrl
    ? user.profileImageUrl.startsWith('http')
      ? user.profileImageUrl
      : `http://localhost:5000${user.profileImageUrl}`
    : null;

  return (
    <header className="sticky top-0 z-30 bg-[var(--sd-topbar-bg)] px-6 lg:px-8 py-5">
      <div className="flex items-center gap-4">
        <button
          className="lg:hidden p-2 rounded-full hover:bg-[var(--sd-nav-hover)] text-[var(--sd-text-primary)] flex-shrink-0"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <XMarkIcon className="w-6 h-6" /> : <Bars3Icon className="w-6 h-6" />}
        </button>

        <form onSubmit={handleSearch} className="w-full max-w-[460px] flex-shrink-0">
          <div className="relative w-full">
            <MagnifyingGlassIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-[var(--sd-text-muted)]" />
            <input
              type="text"
              placeholder="Search notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-14 py-3 rounded-full bg-[#FAFAFB] border border-[#E5E7EB] text-[14px] text-[var(--sd-text-primary)] placeholder-[var(--sd-text-muted)] focus:outline-none focus:border-[var(--sd-accent-light)] focus:ring-2 focus:ring-[var(--sd-accent-light)]/10 transition-all"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[11px] font-medium text-[var(--sd-text-muted)] bg-white border border-[#E5E7EB] px-2 py-0.5 rounded-md">
              ⌘F
            </span>
          </div>
        </form>

        <div className="flex items-center gap-3 flex-shrink-0 ml-auto">
          <SubscriptionStatus variant="header" />

          <button
            onClick={toggleTheme}
            title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            className="w-10 h-10 flex items-center justify-center rounded-full border border-[#E5E7EB] bg-white hover:bg-[var(--sd-nav-hover)] transition-colors"
          >
            {theme === 'light' ? (
              <MoonIcon className="w-[18px] h-[18px] text-[var(--sd-text-secondary)]" />
            ) : (
              <SunIcon className="w-[18px] h-[18px] text-[var(--sd-accent-light)]" />
            )}
          </button>

          <div className="relative">
            <button
              onClick={onNotifClick}
              title="Notifications"
              className="w-10 h-10 flex items-center justify-center rounded-full border border-[#E5E7EB] bg-white hover:bg-[var(--sd-nav-hover)] transition-colors"
            >
              <BellIcon className="w-[18px] h-[18px] text-[var(--sd-text-secondary)]" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] flex items-center justify-center bg-[var(--sd-accent)] text-white text-[10px] font-bold rounded-full px-1">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>
            {showNotifDropdown && (
              <NotificationsDropdown
                notifDropdownRef={notifDropdownRef}
                notifDropdownLoading={notifDropdownLoading}
                recentNotifications={recentNotifications}
                currentUserId={currentUserId}
                handleMarkAsRead={handleMarkAsRead}
                setSelectedNotification={setSelectedNotification}
              />
            )}
          </div>

          <button
            onClick={() => navigate('/student/profile')}
            className="hidden sm:flex items-center gap-3 pl-3 ml-1 hover:opacity-80 transition-opacity"
          >
            {profileImg ? (
              <img
                src={profileImg}
                alt={user?.name || 'Profile'}
                className="w-10 h-10 rounded-full object-cover border border-[#E5E7EB]"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-[var(--sd-accent-muted)] flex items-center justify-center border border-[#E5E7EB]">
                <UserIcon className="w-5 h-5 text-[var(--sd-accent)]" />
              </div>
            )}
            <div className="hidden lg:block text-left min-w-0">
              <p className="text-[14px] font-bold text-[var(--sd-text-primary)] truncate max-w-[150px] leading-tight tracking-tight">
                {user?.name || 'Student'}
              </p>
              <p className="text-[12px] text-[var(--sd-text-secondary)] truncate max-w-[150px]">
                {user?.email || ''}
              </p>
            </div>
          </button>
        </div>
      </div>

      {mobileMenuOpen && <MobileNav onClose={() => setMobileMenuOpen(false)} />}
    </header>
  );
};

const MobileNav = ({ onClose }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const allSections = [
    { key: 'dashboard', label: 'Dashboard' },
    { key: 'notes', label: 'Notes' },
    { key: 'videos', label: 'Videos' },
    { key: 'saved', label: 'Saved Content' },
    { key: 'payment', label: 'Payment' },
    { key: 'profile', label: 'My Profile' },
    { key: 'feedback', label: 'Feedback' },
  ];

  return (
    <nav className="lg:hidden mt-4 pt-4 border-t border-[var(--sd-border)] grid grid-cols-2 gap-2">
      {allSections.map((s) => {
        const path = `/student${s.key === 'dashboard' ? '' : '/' + s.key}`;
        const active = location.pathname === path;
        return (
          <button
            key={s.key}
            onClick={() => { navigate(path); onClose(); }}
            className={`px-3 py-2.5 rounded-full text-sm font-medium transition-colors ${
              active
                ? 'bg-[var(--sd-accent-muted)] text-[var(--sd-accent)]'
                : 'text-[var(--sd-nav-text)] hover:bg-[var(--sd-nav-hover)]'
            }`}
          >
            {s.label}
          </button>
        );
      })}
    </nav>
  );
};

export default StudentTopBar;
