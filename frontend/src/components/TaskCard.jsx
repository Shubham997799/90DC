import React from 'react';
import { Check, Clock, Flag, Edit2, Trash2, SkipForward } from 'lucide-react';

export default function TaskCard({ task, onToggle, onEdit, onDelete, onSkip, showChallengeName = true }) {
  const isCompleted = task.status === 'COMPLETED';
  const isSkipped = task.status === 'SKIPPED';
  const isMissed = task.status === 'MISSED';

  const priorityColors = {
    HIGH: { bg: 'var(--danger-soft)', color: 'var(--danger)' },
    MEDIUM: { bg: 'var(--warning-soft)', color: 'var(--warning)' },
    LOW: { bg: 'var(--success-soft)', color: 'var(--success)' },
  };
  const pStyle = priorityColors[task.priority] || priorityColors.MEDIUM;

  return (
    <div
      className="saas-card p-3 d-flex align-items-center justify-content-between gap-3"
      style={{
        opacity: isCompleted || isSkipped ? 0.85 : 1,
        borderLeft: isCompleted ? '4px solid var(--success)' : isMissed ? '4px solid var(--danger)' : undefined,
      }}
    >
      <div className="d-flex align-items-center gap-3 min-w-0 flex-grow-1">
        <button
          type="button"
          onClick={() => onToggle(task)}
          aria-label={isCompleted ? 'Mark pending' : 'Complete task'}
          className={`task-check-btn ${isCompleted ? 'completed' : ''}`}
        >
          <Check size={20} strokeWidth={3} />
        </button>

        <div className="min-w-0 flex-grow-1">
          <div className="d-flex align-items-center flex-wrap gap-2">
            <span
              className="fw-semibold text-truncate"
              style={{
                textDecoration: isCompleted ? 'line-through' : 'none',
                color: isCompleted ? 'var(--text-muted)' : 'var(--text-primary)',
              }}
            >
              {task.title}
            </span>
            <span
              className="badge rounded-pill"
              style={{ backgroundColor: pStyle.bg, color: pStyle.color, fontSize: '0.7rem' }}
            >
              <Flag size={10} className="me-1" />
              {task.priority}
            </span>
            {isMissed && (
              <span className="badge rounded-pill" style={{ backgroundColor: 'var(--danger-soft)', color: 'var(--danger)', fontSize: '0.7rem' }}>
                Missed
              </span>
            )}
            {isSkipped && (
              <span className="badge rounded-pill bg-secondary bg-opacity-25 text-secondary" style={{ fontSize: '0.7rem' }}>
                Skipped
              </span>
            )}
          </div>

          {task.description && (
            <div className="small text-truncate mt-1" style={{ color: 'var(--text-muted)' }}>
              {task.description}
            </div>
          )}

          <div className="d-flex align-items-center flex-wrap gap-3 mt-1 small" style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>
            {showChallengeName && task.challengeName && (
              <span className="fw-medium" style={{ color: 'var(--primary)' }}>{task.challengeName}</span>
            )}
            {task.category && <span>{task.category}</span>}
            {task.scheduledTime && (
              <span className="d-inline-flex align-items-center gap-1">
                <Clock size={12} /> {task.scheduledTime}
              </span>
            )}
            {task.isRecurring && (
              <span>{task.recurrenceType === 'WEEKLY' ? `Weekly (${task.recurrenceDays || 'Selected'})` : 'Daily'}</span>
            )}
          </div>
        </div>
      </div>

      <div className="d-flex align-items-center gap-1 flex-shrink-0">
        {onSkip && !isCompleted && !isSkipped && (
          <button
            type="button"
            className="btn btn-sm btn-outline-secondary border-0"
            title="Skip for today"
            onClick={() => onSkip(task)}
          >
            <SkipForward size={16} />
          </button>
        )}
        {onEdit && (
          <button
            type="button"
            className="btn btn-sm btn-outline-secondary border-0"
            title="Edit task"
            onClick={() => onEdit(task)}
          >
            <Edit2 size={16} />
          </button>
        )}
        {onDelete && (
          <button
            type="button"
            className="btn btn-sm btn-outline-danger border-0"
            title="Delete task"
            onClick={() => onDelete(task)}
          >
            <Trash2 size={16} />
          </button>
        )}
      </div>
    </div>
  );
}
