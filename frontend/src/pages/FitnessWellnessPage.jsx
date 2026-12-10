import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Dumbbell, HeartPulse, ShieldAlert, Clock, Sparkles, CheckCircle2, Rocket
} from 'lucide-react';
import AppLayout from '../layouts/AppLayout';
import { templateService } from '../services/domainServices';
import { useToast } from '../context/ToastContext';

export default function FitnessWellnessPage() {
  const [templates, setTemplates] = useState([]);
  const [difficulty, setDifficulty] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [launchingId, setLaunchingId] = useState(null);
  const { addToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    templateService.getAll()
      .then((list) => setTemplates(list || []))
      .catch(() => addToast('Could not load fitness templates', 'danger'))
      .finally(() => setLoading(false));
  }, [addToast]);

  const filtered = templates.filter((t) =>
    difficulty === 'ALL' ? true : (t.difficulty || 'BEGINNER').toUpperCase() === difficulty
  );

  const handleLaunch = async (tpl) => {
    setLaunchingId(tpl.id);
    try {
      const created = await templateService.launch(tpl.id);
      addToast(`Launched "${tpl.title}"!`);
      navigate(`/app/challenges/${created.id}`);
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to launch template', 'danger');
    } finally {
      setLaunchingId(null);
    }
  };

  return (
    <AppLayout title="Fitness & Yoga">
    <div className="container-fluid px-0">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1">Fitness, Yoga & Mindfulness Hub</h2>
          <p className="text-muted small mb-0">
            System-curated programs with beginner-friendly progression, equipment notes, and safety guidance.
          </p>
        </div>
        <div className="btn-group">
          {['ALL', 'BEGINNER', 'INTERMEDIATE', 'ADVANCED'].map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setDifficulty(lvl)}
              className={`btn btn-sm ${difficulty === lvl ? 'btn-primary' : 'btn-outline-secondary'}`}
            >
              {lvl === 'ALL' ? 'All Levels' : lvl.charAt(0) + lvl.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Visual Inspiration Banner */}
      <div className="row g-3 mb-4">
        <div className="col-md-6">
          <div className="saas-card overflow-hidden position-relative" style={{ height: 185 }}>
            <img src="/images/strength-gym.jpg" alt="Strength and core training" className="w-100 h-100 object-fit-cover" />
            <div className="position-absolute bottom-0 start-0 end-0 p-3 text-white" style={{ background: 'linear-gradient(transparent, rgba(15,23,42,0.85))' }}>
              <div className="fw-bold d-flex align-items-center gap-2"><Dumbbell size={16} /> Strength, Mobility & Daily Steps</div>
              <div className="small text-white-50">Progressive routines with scheduled rest days</div>
            </div>
          </div>
        </div>
        <div className="col-md-6">
          <div className="saas-card overflow-hidden position-relative" style={{ height: 185 }}>
            <img src="/images/yoga-mindfulness.jpg" alt="Yoga and mindfulness" className="w-100 h-100 object-fit-cover" />
            <div className="position-absolute bottom-0 start-0 end-0 p-3 text-white" style={{ background: 'linear-gradient(transparent, rgba(15,23,42,0.85))' }}>
              <div className="fw-bold d-flex align-items-center gap-2"><HeartPulse size={16} /> Yoga, Breathing & Recovery</div>
              <div className="small text-white-50">Calm nervous-system habits that protect your streak</div>
            </div>
          </div>
        </div>
      </div>

      {/* Safety Notice */}
      <div className="alert alert-light border d-flex align-items-start gap-2 small mb-4">
        <ShieldAlert size={18} className="text-warning flex-shrink-0 mt-1" />
        <div>
          <strong>Fitness Safety Guidance:</strong> Choose a level suited to your current conditioning, warm up gently, and never push through sharp pain. These templates are for general wellness—not medical rehabilitation. Consult a physician if you have an injury or medical condition.
        </div>
      </div>

      {loading ? (
        <div className="text-center py-5 text-muted">Loading templates...</div>
      ) : (
        <div className="row g-3">
          {filtered.map((tpl) => (
            <div className="col-md-6 col-xl-4" key={tpl.id}>
              <div className="saas-card p-4 h-100 d-flex flex-column justify-content-between">
                <div>
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span className="badge rounded-pill text-bg-primary">{tpl.categoryName}</span>
                    <span className="badge rounded-pill text-bg-light border">
                      {tpl.difficulty || 'BEGINNER'} • {tpl.durationDays}d
                    </span>
                  </div>
                  <h5 className="fw-bold mb-1">{tpl.title}</h5>
                  <p className="small text-muted mb-3">{tpl.description}</p>

                  <div className="small mb-3 d-flex flex-column gap-1">
                    <div className="d-flex align-items-center gap-2 text-secondary">
                      <Clock size={14} className="text-primary" /> {tpl.scheduleHint || 'Daily 20–30 mins'}
                    </div>
                    <div className="d-flex align-items-center gap-2 text-secondary">
                      <Sparkles size={14} className="text-warning" /> Equipment: {tpl.equipmentNeeded || 'None / Bodyweight'} • +{tpl.xpReward || 250} XP
                    </div>
                  </div>

                  {tpl.tasks && tpl.tasks.length > 0 && (
                    <div className="bg-light rounded-3 p-2 mb-3">
                      <div className="text-muted fw-semibold mb-1" style={{ fontSize: 11 }}>INCLUDED DAILY TASKS</div>
                      {tpl.tasks.slice(0, 3).map((task) => (
                        <div key={task} className="small d-flex align-items-center gap-1">
                          <CheckCircle2 size={13} className="text-success" /> <span>{task}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {tpl.safetyGuidance && (
                    <div className="text-muted mb-3" style={{ fontSize: 11 }}>
                      <strong>Safety:</strong> {tpl.safetyGuidance}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  className="btn btn-primary w-100 rounded-pill fw-semibold"
                  disabled={launchingId === tpl.id}
                  onClick={() => handleLaunch(tpl)}
                >
                  <Rocket size={15} className="me-1" />
                  {launchingId === tpl.id ? 'Starting Challenge...' : 'Start This Challenge'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
    </AppLayout>
  );
}
