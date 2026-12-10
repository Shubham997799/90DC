import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, ArrowRight, Pause, Play } from 'lucide-react';
import IconMapper from './IconMapper';
import ProgressBar from './ProgressBar';

export default function ChallengeCard({ challenge, onPauseResume }) {
  const statusStyles = {
    ACTIVE: { bg: 'var(--success-soft)', color: 'var(--success)', label: 'Active' },
    PAUSED: { bg: 'var(--warning-soft)', color: 'var(--warning)', label: 'Paused' },
    COMPLETED: { bg: 'var(--primary-soft)', color: 'var(--primary)', label: 'Completed' },
    ARCHIVED: { bg: 'var(--bg-surface-alt)', color: 'var(--text-muted)', label: 'Archived' },
  };
  const st = statusStyles[challenge.status] || statusStyles.ACTIVE;

  return (
    <div className="saas-card h-100 d-flex flex-column justify-content-between">
      <div>
        <div className="d-flex align-items-start justify-content-between gap-2 mb-3">
          <div className="d-flex align-items-center gap-3 min-w-0">
            <div
              className="d-flex align-items-center justify-content-center flex-shrink-0"
              style={{
                width: 46,
                height: 46,
                borderRadius: 14,
                backgroundColor: `${challenge.categoryColor || '#6366f1'}20`,
                color: challenge.categoryColor || '#6366f1',
              }}
            >
              <IconMapper name={challenge.icon} size={22} />
            </div>
            <div className="min-w-0">
              <div className="small fw-semibold" style={{ color: challenge.categoryColor || 'var(--primary)', fontSize: '0.75rem' }}>
                {challenge.categoryName}
              </div>
              <h6 className="fw-bold mb-0 text-truncate">{challenge.name}</h6>
            </div>
          </div>

          <span className="badge rounded-pill px-2 py-1" style={{ backgroundColor: st.bg, color: st.color, fontSize: '0.72rem' }}>
            {st.label}
          </span>
        </div>

        {challenge.description && (
          <p className="small mb-3" style={{ color: 'var(--text-secondary)', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            {challenge.description}
          </p>
        )}

        <div className="mb-3">
          <div className="d-flex justify-content-between small mb-1">
            <span style={{ color: 'var(--text-muted)' }}>
              Day <strong>{challenge.currentDay}</strong> / {challenge.durationDays}
            </span>
            <span className="fw-bold" style={{ color: 'var(--primary)' }}>
              {challenge.progressPercentage}%
            </span>
          </div>
          <ProgressBar
            value={challenge.progressPercentage}
            color={challenge.categoryColor || 'var(--primary)'}
          />
        </div>

        <div className="d-flex justify-content-between small mb-3" style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
          <span>{challenge.completedTasksCount || 0} tasks done</span>
          <span>{challenge.remainingDays} days left</span>
        </div>
      </div>

      <div className="d-flex align-items-center justify-content-between gap-2 pt-2 border-top" style={{ borderColor: 'var(--border-color)' }}>
        <div className="d-flex align-items-center gap-1 small" style={{ color: 'var(--text-muted)', fontSize: '0.76rem' }}>
          <Calendar size={14} />
          <span>{challenge.startDate}</span>
        </div>
        <div className="d-flex align-items-center gap-2">
          {onPauseResume && (challenge.status === 'ACTIVE' || challenge.status === 'PAUSED') && (
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary"
              onClick={() => onPauseResume(challenge)}
              title={challenge.status === 'ACTIVE' ? 'Pause' : 'Resume'}
            >
              {challenge.status === 'ACTIVE' ? <Pause size={14} /> : <Play size={14} />}
            </button>
          )}
          <Link to={`/app/challenges/${challenge.id}`} className="btn btn-sm btn-primary">
            Open <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
}
