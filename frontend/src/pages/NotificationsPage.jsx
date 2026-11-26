import React, { useEffect, useState, useCallback } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import AppLayout from '../layouts/AppLayout';
import { notificationService } from '../services/domainServices';
import { useToast } from '../context/ToastContext';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const { addToast } = useToast();

  const load = useCallback(async () => {
    const res = await notificationService.getAll();
    setNotifications(res.notifications || []);
    setUnreadCount(res.unreadCount || 0);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleMarkRead = async (id) => {
    await notificationService.markRead(id);
    load();
  };

  const handleMarkAll = async () => {
    await notificationService.markAllRead();
    addToast('All notifications marked as read');
    load();
  };

  return (
    <AppLayout title="Notifications">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <span className="small text-muted">{unreadCount} unread notifications</span>
        {unreadCount > 0 && (
          <button type="button" onClick={handleMarkAll} className="btn btn-sm btn-outline-primary">
            <CheckCheck size={16} /> Mark All Read
          </button>
        )}
      </div>

      <div className="saas-card">
        {notifications.length === 0 ? (
          <div className="text-center py-5 text-muted small">
            <Bell size={28} className="mb-2" />
            <div>You're all caught up!</div>
          </div>
        ) : (
          <div className="d-flex flex-column gap-2">
            {notifications.map((n) => (
              <div
                key={n.id}
                onClick={() => !n.isRead && handleMarkRead(n.id)}
                className="p-3 rounded-3 d-flex justify-content-between align-items-start"
                style={{
                  background: n.isRead ? 'transparent' : 'var(--primary-soft)',
                  border: '1px solid var(--border-color)',
                  cursor: n.isRead ? 'default' : 'pointer',
                }}
              >
                <div>
                  <div className="fw-bold small">{n.title}</div>
                  <div className="small mt-1" style={{ color: 'var(--text-secondary)' }}>{n.message}</div>
                  <div className="small mt-1" style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                    {new Date(n.createdAt).toLocaleString()}
                  </div>
                </div>
                {!n.isRead && <span className="badge rounded-pill bg-primary">New</span>}
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
