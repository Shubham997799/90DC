import React, { useState, useEffect } from 'react';
import {
  ShieldCheck, LayoutDashboard, Users, BarChart3, Target, CheckSquare,
  Award, Bell, Flag, Lock, Server, FileText, Settings, LogOut, Menu, X,
  PanelLeftClose, PanelLeftOpen
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ADMIN_GROUPS = [
  {
    heading: 'Analytics & Insights',
    items: [
      { id: 'overview', label: 'Overview', icon: LayoutDashboard },
      { id: 'engagement', label: 'Engagement', icon: BarChart3 },
      { id: 'challenges', label: 'Challenges & Templates', icon: Target },
      { id: 'tasks', label: 'Task Metrics', icon: CheckSquare },
    ],
  },
  {
    heading: 'Community & Rewards',
    items: [
      { id: 'users', label: 'Users', icon: Users },
      { id: 'social', label: 'Friends & Groups', icon: Users },
      { id: 'badges', label: 'Badge Management', icon: Award },
      { id: 'announcements', label: 'Notifications', icon: Bell },
    ],
  },
  {
    heading: 'Governance & Health',
    items: [
      { id: 'reports', label: 'Support & Reports', icon: Flag },
      { id: 'security', label: 'Security Center', icon: Lock },
      { id: 'health', label: 'System & Email Health', icon: Server },
      { id: 'audit', label: 'Audit Logs', icon: FileText },
      { id: 'settings', label: 'Settings', icon: Settings },
    ],
  },
];

export default function AdminLayout({ activeSection, onSelectSection, children }) {
  const { user, logout } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  const sidebarWidth = collapsed ? 76 : 264;

  return (
    <div className="d-flex min-vh-100" style={{ background: '#f1f5f9', color: '#0f172a', overflowX: 'clip' }}>
      {drawerOpen && (
        <div
          className="d-lg-none position-fixed top-0 start-0 w-100 h-100"
          style={{ background: 'rgba(15,23,42,0.5)', zIndex: 1025 }}
          onClick={() => setDrawerOpen(false)}
        />
      )}

      {/* Enterprise Deep-Navy Admin Sidebar */}
      <aside
        className={`d-flex flex-column position-fixed top-0 bottom-0 start-0 ${drawerOpen ? 'd-flex' : 'd-none d-lg-flex'}`}
        style={{
          width: sidebarWidth,
          background: '#0f172a',
          color: '#e2e8f0',
          zIndex: 1030,
          transition: 'width 0.2s ease',
          borderRight: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        <div className="d-flex align-items-center justify-content-between px-3 py-3 border-bottom" style={{ borderColor: 'rgba(255,255,255,0.08)', height: 64 }}>
          <div className="d-flex align-items-center gap-2 overflow-hidden">
            <div className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0" style={{ width: 34, height: 34, background: 'linear-gradient(135deg, #2563eb, #4f46e5)' }}>
              <ShieldCheck size={18} color="#fff" />
            </div>
            {!collapsed && (
              <div className="text-truncate">
                <div className="fw-bold lh-1 text-white" style={{ fontSize: '0.96rem' }}>90DC Admin</div>
                <div style={{ fontSize: '0.68rem', color: '#93c5fd' }}>{user?.role || 'ADMIN'}</div>
              </div>
            )}
          </div>
          <button
            type="button"
            className="btn btn-sm btn-link text-white-50 d-none d-lg-inline-flex p-1"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            style={{ minHeight: 'auto' }}
          >
            {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
          </button>
          <button type="button" className="btn btn-sm btn-link text-white d-lg-none p-1" onClick={() => setDrawerOpen(false)} aria-label="Close menu">
            <X size={18} />
          </button>
        </div>

        <nav className="flex-grow-1 p-2 d-flex flex-column gap-2 overflow-auto">
          {ADMIN_GROUPS.map((group) => (
            <div key={group.heading} className="mb-1">
              {!collapsed && (
                <div className="px-3 py-1 text-uppercase fw-bold" style={{ fontSize: '0.64rem', letterSpacing: '0.06em', color: '#64748b' }}>
                  {group.heading}
                </div>
              )}
              <div className="d-flex flex-column gap-1">
                {group.items.map(({ id, label, icon: Icon }) => {
                  const active = activeSection === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      title={collapsed ? label : undefined}
                      onClick={() => {
                        onSelectSection(id);
                        setDrawerOpen(false);
                      }}
                      className={`btn d-flex align-items-center ${collapsed ? 'justify-content-center px-2' : 'text-start px-3'} gap-2 py-2 border-0`}
                      style={{
                        borderRadius: 10,
                        background: active ? 'rgba(37, 99, 235, 0.28)' : 'transparent',
                        color: active ? '#ffffff' : '#cbd5e1',
                        fontWeight: active ? 600 : 500,
                        fontSize: '0.86rem',
                        minHeight: 38,
                      }}
                    >
                      <Icon size={16} className="flex-shrink-0" />
                      {!collapsed && <span className="text-truncate">{label}</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-3 border-top" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
          {!collapsed && (
            <div className="small text-truncate mb-2" style={{ color: '#93c5fd', fontSize: '0.75rem' }}>
              {user?.email}
            </div>
          )}
          <button
            type="button"
            onClick={logout}
            className="btn btn-sm btn-outline-light w-100 d-flex align-items-center justify-content-center gap-2"
            title="Sign Out"
          >
            <LogOut size={15} /> {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-grow-1 d-flex flex-column min-vh-100 w-100" style={{ marginLeft: 0 }}>
        <style>{`@media (min-width: 992px) { .admin-main-pad { margin-left: ${sidebarWidth}px !important; transition: margin-left 0.2s ease; } }`}</style>
        <div className="admin-main-pad flex-grow-1 d-flex flex-column">
          <header className="bg-white border-bottom px-4 d-flex align-items-center justify-content-between sticky-top" style={{ height: 64, zIndex: 1020 }}>
            <div className="d-flex align-items-center gap-3">
              <button type="button" className="btn btn-outline-secondary d-lg-none px-2" onClick={() => setDrawerOpen(true)} aria-label="Open admin menu">
                <Menu size={20} />
              </button>
              <div>
                <h5 className="fw-bold mb-0">90DC Operations & Analytics</h5>
                <div className="small text-muted d-none d-sm-block">Live platform metrics • Role: {user?.role}</div>
              </div>
            </div>
            <span className="badge rounded-pill px-3 py-2" style={{ background: '#eff6ff', color: '#1d4ed8' }}>
              {user?.role}
            </span>
          </header>
          <main className="p-3 p-md-4 flex-grow-1" style={{ maxWidth: 1480, width: '100%', margin: '0 auto' }}>
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
