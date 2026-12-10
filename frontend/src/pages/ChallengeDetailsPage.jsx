import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CalendarDays, Edit2, Pause, Play, Archive, Trash2, CheckCircle2, Plus } from 'lucide-react';
import AppLayout from '../layouts/AppLayout';
import ProgressBar from '../components/ProgressBar';
import TaskCard from '../components/TaskCard';
import IconMapper from '../components/IconMapper';
import { challengeService, taskService } from '../services/domainServices';
import { useToast } from '../context/ToastContext';

export default function ChallengeDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [challenge, setChallenge] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const today = new Date().toISOString().slice(0, 10);

  const load = useCallback(async () => {
    try {
      const [ch, tks] = await Promise.all([
        challengeService.getOne(id),
        taskService.getTasks(today, id),
      ]);
      setChallenge(ch);
      setTasks(tks);
    } catch {
      addToast('Challenge not found', 'error');
      navigate('/challenges');
    } finally {
      setLoading(false);
    }
  }, [id, today, addToast, navigate]);

  useEffect(() => {
    load();
  }, [load]);

  const handleToggle = async (task) => {
    try {
      if (task.status === 'COMPLETED') {
        await taskService.pending(task.id, today);
      } else {
        await taskService.complete(task.id, today);
        addToast('Task completed!');
      }
      load();
    } catch (err) {
      addToast(err.response?.data?.message || 'Error updating task', 'error');
    }
  };

  const handleAction = async (action) => {
    try {
      if (action === 'pause') await challengeService.pause(id);
      if (action === 'resume') await challengeService.resume(id);
      if (action === 'archive') await challengeService.archive(id);
      if (action === 'complete') await challengeService.complete(id);
      if (action === 'delete') {
        if (!window.confirm('Delete this challenge and all its tasks?')) return;
        await challengeService.remove(id);
        addToast('Challenge deleted');
        navigate('/challenges');
        return;
      }
      addToast('Challenge updated');
      load();
    } catch {
      addToast('Action failed', 'error');
    }
  };

  if (loading || !challenge) {
    return <AppLayout title="Challenge Details"><div className="text-center py-5"><div className="spinner-border text-primary" /></div></AppLayout>;
  }

  return (
    <AppLayout title="Challenge Details">
      <div className="saas-card mb-4">
        <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mb-4">
          <div className="d-flex align-items-center gap-3">
            <div
              className="d-flex align-items-center justify-content-center"
              style={{
                width: 56,
                height: 56,
                borderRadius: 16,
                backgroundColor: `${challenge.categoryColor}20`,
                color: challenge.categoryColor,
              }}
            >
              <IconMapper name={challenge.icon} size={28} />
            </div>
            <div>
              <span className="badge rounded-pill mb-1" style={{ background: `${challenge.categoryColor}20`, color: challenge.categoryColor }}>
                {challenge.categoryName} • {challenge.status}
              </span>
              <h4 className="fw-bold mb-0">{challenge.name}</h4>
            </div>
          </div>

          <div className="d-flex flex-wrap gap-2">
            <Link to={`/app/calendar?challengeId=${challenge.id}`} className="btn btn-primary btn-sm">
              <CalendarDays size={16} /> 90-Day Calendar
            </Link>
            <Link to={`/app/challenges/${challenge.id}/edit`} className="btn btn-outline-secondary btn-sm">
              <Edit2 size={16} /> Edit
            </Link>
            {challenge.status === 'ACTIVE' && (
              <button type="button" onClick={() => handleAction('pause')} className="btn btn-outline-warning btn-sm">
                <Pause size={16} /> Pause
              </button>
            )}
            {challenge.status === 'PAUSED' && (
              <button type="button" onClick={() => handleAction('resume')} className="btn btn-outline-success btn-sm">
                <Play size={16} /> Resume
              </button>
            )}
            {challenge.status !== 'COMPLETED' && (
              <button type="button" onClick={() => handleAction('complete')} className="btn btn-outline-primary btn-sm">
                <CheckCircle2 size={16} /> Complete
              </button>
            )}
            <button type="button" onClick={() => handleAction('archive')} className="btn btn-outline-secondary btn-sm">
              <Archive size={16} /> Archive
            </button>
            <button type="button" onClick={() => handleAction('delete')} className="btn btn-outline-danger btn-sm">
              <Trash2 size={16} />
            </button>
          </div>
        </div>

        {challenge.description && <p className="mb-3" style={{ color: 'var(--text-secondary)' }}>{challenge.description}</p>}
        {challenge.personalGoal && (
          <div className="p-3 rounded-3 mb-3" style={{ background: 'var(--bg-surface-alt)' }}>
            <strong className="small">Personal Goal:</strong> <span className="small">{challenge.personalGoal}</span>
          </div>
        )}

        <div className="row g-3 mb-3">
          <div className="col-6 col-md-3">
            <div className="small" style={{ color: 'var(--text-muted)' }}>Current Day</div>
            <div className="fw-bold fs-5">Day {challenge.currentDay} / {challenge.durationDays}</div>
          </div>
          <div className="col-6 col-md-3">
            <div className="small" style={{ color: 'var(--text-muted)' }}>Completed Days</div>
            <div className="fw-bold fs-5">{challenge.completedDays} days</div>
          </div>
          <div className="col-6 col-md-3">
            <div className="small" style={{ color: 'var(--text-muted)' }}>Remaining Days</div>
            <div className="fw-bold fs-5">{challenge.remainingDays} days</div>
          </div>
          <div className="col-6 col-md-3">
            <div className="small" style={{ color: 'var(--text-muted)' }}>Timeline</div>
            <div className="fw-semibold small mt-1">{challenge.startDate} → {challenge.endDate}</div>
          </div>
        </div>

        <ProgressBar value={challenge.progressPercentage} height={10} showLabel color={challenge.categoryColor} />
      </div>

      <div className="saas-card">
        <div className="d-flex align-items-center justify-content-between mb-3">
          <h5 className="fw-bold mb-0">Today's Tasks ({tasks.length})</h5>
          <Link to={`/app/tasks?challengeId=${challenge.id}`} className="btn btn-sm btn-primary">
            <Plus size={16} /> Add / Manage Tasks
          </Link>
        </div>

        {tasks.length === 0 ? (
          <p className="small mb-0" style={{ color: 'var(--text-muted)' }}>No tasks scheduled for today in this challenge.</p>
        ) : (
          <div className="d-flex flex-column gap-2">
            {tasks.map((t) => (
              <TaskCard key={t.id} task={t} onToggle={handleToggle} showChallengeName={false} />
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
