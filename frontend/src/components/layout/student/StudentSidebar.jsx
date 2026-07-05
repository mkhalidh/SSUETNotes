import { useLocation, useNavigate } from 'react-router-dom';
import {
  ChartBarIcon,
  BookOpenIcon,
  AcademicCapIcon,
  ArrowDownTrayIcon,
  UserIcon,
  StarIcon,
  ArrowLeftOnRectangleIcon,
  Cog6ToothIcon,
  QuestionMarkCircleIcon,
} from '@heroicons/react/24/outline';
import StudentLogo from './StudentLogo';

const menuSections = [
  { key: 'dashboard', label: 'Dashboard', icon: ChartBarIcon },
  { key: 'notes', label: 'Notes', icon: BookOpenIcon },
  { key: 'videos', label: 'Videos', icon: AcademicCapIcon },
  { key: 'saved', label: 'Saved Content', icon: ArrowDownTrayIcon },
  {
    key: 'payment',
    label: 'Payment',
    icon: ({ className }) => (
      <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
      </svg>
    ),
  },
];

const generalSections = [
  { key: 'profile', label: 'Settings', icon: Cog6ToothIcon },
  { key: 'feedback', label: 'Help', icon: QuestionMarkCircleIcon },
];

const getPath = (key) => `/student${key === 'dashboard' ? '' : '/' + key}`;

const NavItem = ({ section, isActive, onClick }) => {
  const Icon = section.icon;
  return (
    <button
      onClick={onClick}
      className={`group relative flex items-center gap-3 w-full pl-5 pr-4 py-3 rounded-full text-[15px] font-medium transition-all duration-200 ${
        isActive
          ? 'bg-[var(--sd-accent-muted)] text-[var(--sd-accent)] font-semibold'
          : 'text-[var(--sd-nav-text)] hover:bg-[var(--sd-nav-hover)] hover:text-[var(--sd-text-primary)]'
      }`}
    >
      {isActive && (
        <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-6 rounded-r-full bg-[var(--sd-accent)]" />
      )}
      <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-[var(--sd-accent)]' : ''}`} />
      <span>{section.label}</span>
    </button>
  );
};

const StudentSidebar = ({ onLogout }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const isActive = (key) => location.pathname === getPath(key);

  return (
    <aside className="hidden lg:flex flex-col w-[280px] bg-[var(--sd-sidebar-bg)] border-r border-[var(--sd-border)] px-5 py-7 flex-shrink-0">
      <div className="mb-10 px-1">
        <StudentLogo />
      </div>

      <p className="text-[11px] font-semibold tracking-[0.12em] text-[var(--sd-text-muted)] uppercase px-4 mb-3">
        Menu
      </p>
      <nav className="flex flex-col gap-1 mb-8">
        {menuSections.map((section) => (
          <NavItem
            key={section.key}
            section={section}
            isActive={isActive(section.key)}
            onClick={() => navigate(getPath(section.key))}
          />
        ))}
      </nav>

      <p className="text-[11px] font-semibold tracking-[0.12em] text-[var(--sd-text-muted)] uppercase px-4 mb-3">
        General
      </p>
      <nav className="flex flex-col gap-1">
        {generalSections.map((section) => (
          <NavItem
            key={section.key}
            section={section}
            isActive={isActive(section.key)}
            onClick={() => navigate(getPath(section.key))}
          />
        ))}
        <button
          onClick={onLogout}
          className="flex items-center gap-3 w-full px-4 py-3 rounded-full text-[15px] font-medium text-[var(--sd-nav-text)] hover:bg-[var(--sd-nav-hover)] hover:text-[var(--sd-text-primary)] transition-all duration-200"
        >
          <ArrowLeftOnRectangleIcon className="w-5 h-5" />
          <span>Logout</span>
        </button>
      </nav>

      <div
        className="mt-auto mx-1 p-6 rounded-[24px] text-white relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #0E5C3F 0%, #14804A 50%, #0a3d2a 100%)' }}
      >
        <div className="absolute -right-6 -bottom-6 w-28 h-28 rounded-full bg-white/5" />
        <p className="text-sm font-bold mb-1 relative z-10">Study Smarter</p>
        <p className="text-xs text-white/75 mb-5 relative z-10 leading-relaxed">
          Access notes, videos &amp; save your favorites all in one place.
        </p>
        <button
          onClick={() => navigate('/student/notes')}
          className="relative z-10 w-full py-2.5 rounded-full bg-white/15 hover:bg-white/25 text-sm font-semibold transition-colors border border-white/25 text-white"
        >
          Browse Notes
        </button>
      </div>
    </aside>
  );
};

export default StudentSidebar;
