import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Target, CheckSquare, CalendarDays, BarChart3,
  BookOpen, History, Bell, User, Settings, LogOut, Flame, X, Users, Rocket,
  Dumbbell, Utensils, Footprints
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { to: '/app/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/app/challenges', label: 'My Challenges', icon: Target },
  { to: '/app/fitness', label: 'Fitness & Yoga', icon: Dumbbell },
  { to: '/app/nutrition', label: 'Nutrition & Water', icon: Utensils },
  { to: '/app/tracker', label: 'Activity Tracker', icon: Footprints },
  { to: '/app/templates', label: 'Templates', icon: Rocket },
  { to: '/app/tasks', label: 'Daily Tasks', icon: CheckSquare },
  { to: '/app/calendar', label: '90-Day Calendar', icon: CalendarDays },
  { to: '/app/social', label: 'Friends & Squads', icon: Users },
  { to: '/app/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/app/journal', label: 'Daily Journal', icon: BookOpen },
  { to: '/app/activity', label: 'Activity History', icon: History },
  { to: '/app/notifications', label: 'Notifications', icon: Bell },
  { to: '/app/profile', label: 'Profile', icon: User },
  { to: '/app/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ isOpen, onClose }) {
  const { logout } = useAuth();

  return (
    <>
      {isOpen && <div className="sidebar-backdrop d-lg-none" onClick={onClose} />}
      <aside className={`app-sidebar ${isOpen ? 'open' : ''}`}>
        <div className="d-flex align-items-center justify-content-between px-3 py-3 border-bottom" style={{ borderColor: 'var(--border-color)', height: 'var(--navbar-height)' }}>
          <div className="d-flex align-items-center gap-2">
            <div
              className="d-flex align-items-center justify-content-center"
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: 'linear-gradient(135deg, #2563eb, #7c3aed)',
                color: '#fff',
              }}
            >
              <Flame size={20} />
            </div>
            <div>
              <div className="fw-extrabold lh-1" style={{ fontSize: '1.05rem', letterSpacing: '-0.02em' }}>90DC</div>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>Challenge Your Limits</div>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-link d-lg-none p-1 text-muted"
            onClick={onClose}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-grow-1 p-3 d-flex flex-column gap-1 overflow-auto">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) => `nav-link-item ${isActive ? 'active' : ''}`}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-top" style={{ borderColor: 'var(--border-color)' }}>
          <button
            type="button"
            onClick={logout}
            className="nav-link-item w-100 border-0 bg-transparent text-danger"
          >
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
