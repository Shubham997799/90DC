import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, Sun, Moon, Bell, Plus } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { notificationService } from '../services/domainServices';

export default function Navbar({ onMenuClick, pageTitle }) {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    notificationService.getUnreadCount()
      .then((res) => setUnreadCount(res.unreadCount || 0))
      .catch(() => {});
  }, []);

  const initials = (user?.fullName || 'U')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="app-navbar">
      <div className="d-flex align-items-center gap-3">
        <button
          type="button"
          className="btn btn-outline-secondary d-lg-none px-2"
          onClick={onMenuClick}
          aria-label="Open menu"
          style={{ minWidth: 44 }}
        >
          <Menu size={20} />
        </button>
        <h5 className="mb-0 fw-bold text-truncate">{pageTitle}</h5>
      </div>

      <div className="d-flex align-items-center gap-2">
        <Link to="/app/challenges/new" className="btn btn-primary btn-sm d-none d-sm-inline-flex px-3">
          <Plus size={16} /> New Challenge
        </Link>

        <button
          type="button"
          onClick={toggleTheme}
          className="btn btn-outline-secondary px-2"
          aria-label="Toggle theme"
          title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
          style={{ minWidth: 44 }}
        >
          {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
        </button>

        <Link
          to="/app/notifications"
          className="btn btn-outline-secondary px-2 position-relative"
          aria-label="Notifications"
          style={{ minWidth: 44 }}
        >
          <Bell size={18} />
          {unreadCount > 0 && (
            <span
              className="position-absolute badge rounded-pill bg-danger"
              style={{ top: 4, right: 4, fontSize: '0.62rem', padding: '2px 5px' }}
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </Link>

        <Link to="/app/profile" className="text-decoration-none ms-1">
          <div
            className="d-flex align-items-center justify-content-center fw-bold text-white"
            style={{
              width: 40,
              height: 40,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #6366f1, #ec4899)',
              fontSize: '0.85rem',
            }}
            title={user?.fullName}
          >
            {initials}
          </div>
        </Link>
      </div>
    </header>
  );
}
