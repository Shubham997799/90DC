import React, { useEffect, useState, useCallback } from 'react';
import { Search, History } from 'lucide-react';
import AppLayout from '../layouts/AppLayout';
import { activityService } from '../services/domainServices';

export default function ActivityPage() {
  const [logs, setLogs] = useState([]);
  const [type, setType] = useState('ALL');
  const [q, setQ] = useState('');

  const load = useCallback(async () => {
    const res = await activityService.getAll({ type, q });
    setLogs(res);
  }, [type, q]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <AppLayout title="Activity History">
      <div className="saas-card mb-4">
        <div className="row g-2 align-items-center">
          <div className="col-12 col-md-6">
            <div className="position-relative">
              <Search size={16} className="position-absolute top-50 translate-middle-y ms-3 text-muted" />
              <input
                type="text"
                className="form-control ps-5"
                placeholder="Search activity..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>
          </div>
          <div className="col-12 col-md-6">
            <select className="form-select" value={type} onChange={(e) => setType(e.target.value)}>
              <option value="ALL">All Activity Types</option>
              <option value="TASK_COMPLETED">Task Completed</option>
              <option value="TASK_CREATED">Task Created</option>
              <option value="TASK_UPDATED">Task Updated</option>
              <option value="CHALLENGE_CREATED">Challenge Created</option>
              <option value="CHALLENGE_PAUSED">Challenge Paused</option>
              <option value="CHALLENGE_ACTIVE">Challenge Resumed</option>
              <option value="ACHIEVEMENT_UNLOCKED">Achievement Unlocked</option>
            </select>
          </div>
        </div>
      </div>

      <div className="saas-card">
        {logs.length === 0 ? (
          <div className="text-center py-5 text-muted small">
            <History size={28} className="mb-2" />
            <div>No activity records found.</div>
          </div>
        ) : (
          <div className="d-flex flex-column gap-3">
            {logs.map((l) => (
              <div key={l.id} className="d-flex justify-content-between align-items-start pb-3 border-bottom" style={{ borderColor: 'var(--border-color)' }}>
                <div>
                  <span className="badge rounded-pill mb-1" style={{ background: 'var(--primary-soft)', color: 'var(--primary)', fontSize: '0.7rem' }}>
                    {l.activityType.replace('_', ' ')}
                  </span>
                  <div className="fw-semibold small">{l.title}</div>
                  {l.description && <div className="small text-muted">{l.description}</div>}
                </div>
                <div className="small text-muted text-nowrap ms-2">
                  {new Date(l.createdAt).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
