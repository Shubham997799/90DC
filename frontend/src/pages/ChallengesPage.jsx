import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import AppLayout from '../layouts/AppLayout';
import ChallengeCard from '../components/ChallengeCard';
import { challengeService } from '../services/domainServices';
import { useToast } from '../context/ToastContext';

const STATUSES = ['ALL', 'ACTIVE', 'PAUSED', 'COMPLETED', 'ARCHIVED'];

export default function ChallengesPage() {
  const [challenges, setChallenges] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await challengeService.getAll(filter);
      setChallenges(res);
    } catch {
      addToast('Failed to load challenges', 'error');
    } finally {
      setLoading(false);
    }
  }, [filter, addToast]);

  useEffect(() => {
    load();
  }, [load]);

  const handlePauseResume = async (ch) => {
    try {
      if (ch.status === 'ACTIVE') {
        await challengeService.pause(ch.id);
        addToast('Challenge paused', 'info');
      } else {
        await challengeService.resume(ch.id);
        addToast('Challenge resumed!');
      }
      load();
    } catch {
      addToast('Failed to update status', 'error');
    }
  };

  return (
    <AppLayout title="My Challenges">
      <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3 mb-4">
        <div className="d-flex flex-wrap gap-2">
          {STATUSES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setFilter(s)}
              className={`btn btn-sm ${filter === s ? 'btn-primary' : 'btn-outline-secondary'}`}
            >
              {s.charAt(0) + s.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
        <Link to="/app/challenges/new" className="btn btn-primary">
          <Plus size={18} /> Create Challenge
        </Link>
      </div>

      {loading ? (
        <div className="text-center py-5"><div className="spinner-border text-primary" /></div>
      ) : challenges.length === 0 ? (
        <div className="saas-card text-center py-5">
          <h5 className="fw-bold mb-2">No challenges found</h5>
          <p className="small mb-3" style={{ color: 'var(--text-muted)' }}>
            Start a 90-day challenge to build lasting habits and track your progress.
          </p>
          <Link to="/app/challenges/new" className="btn btn-primary">
            <Plus size={18} /> Start 90-Day Challenge
          </Link>
        </div>
      ) : (
        <div className="row g-3">
          {challenges.map((ch) => (
            <div key={ch.id} className="col-12 col-md-6 col-xl-4">
              <ChallengeCard challenge={ch} onPauseResume={handlePauseResume} />
            </div>
          ))}
        </div>
      )}
    </AppLayout>
  );
}
