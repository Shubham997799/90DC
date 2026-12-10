import React, { useEffect, useState, useCallback } from 'react';
import { Footprints, Flame, Timer, Sparkles, Info, Save } from 'lucide-react';
import AppLayout from '../layouts/AppLayout';
import { wellnessService } from '../services/domainServices';
import { useToast } from '../context/ToastContext';

export default function ActivityTrackerPage() {
  const [data, setData] = useState(null);
  const [form, setForm] = useState({
    steps: 0,
    distanceKm: 0,
    activeMinutes: 0,
    workoutType: 'Brisk Walk',
    workoutDurationMinutes: 0,
    meditationMinutes: 0,
    stretchingMinutes: 0,
    notes: '',
  });
  const [saving, setSaving] = useState(false);
  const { addToast } = useToast();

  const load = useCallback(async () => {
    try {
      const res = await wellnessService.getActivities();
      setData(res);
      if (res?.today) {
        setForm({
          steps: res.today.steps || 0,
          distanceKm: res.today.distanceKm || 0,
          activeMinutes: res.today.activeMinutes || 0,
          workoutType: res.today.workoutType || 'Brisk Walk',
          workoutDurationMinutes: res.today.workoutDurationMinutes || 0,
          meditationMinutes: res.today.meditationMinutes || 0,
          stretchingMinutes: res.today.stretchingMinutes || 0,
          notes: res.today.notes || '',
        });
      }
    } catch {
      addToast('Failed to load activity tracker', 'danger');
    }
  }, [addToast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await wellnessService.logActivity(form);
      addToast('Daily activity saved!');
      load();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to save activity', 'danger');
    } finally {
      setSaving(false);
    }
  };

  const stepGoal = data?.stepGoal || 8000;
  const stepPct = Math.min(100, Math.round(((form.steps || 0) / stepGoal) * 100));

  return (
    <AppLayout title="Activity Tracker">
    <div className="container-fluid px-0">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1">Daily Activity & Movement Tracker</h2>
          <p className="text-muted small mb-0">
            Log steps, distance, workouts, stretching, and mindfulness minutes in one clean tracker.
          </p>
        </div>
        <span className="badge rounded-pill text-bg-light border px-3 py-2">
          Source: Manual Entry (Health Connect & Apple Health on Roadmap)
        </span>
      </div>

      {/* Transparency Banner */}
      <div className="alert alert-light border small d-flex align-items-center gap-2 mb-4">
        <Info size={17} className="text-primary flex-shrink-0" />
        <span>{data?.dataSourceNote || 'Steps and workouts shown here are manually logged by you. Wearable integrations are planned for a future release.'}</span>
      </div>

      {/* Top KPI Row */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-lg-3">
          <div className="saas-card p-3 h-100">
            <div className="small text-muted d-flex align-items-center gap-1 mb-1">
              <Footprints size={15} className="text-primary" /> Steps Today
            </div>
            <div className="fs-3 fw-bold">{Number(form.steps || 0).toLocaleString()}</div>
            <div className="progress mt-2" style={{ height: 6 }}>
              <div className="progress-bar bg-primary" style={{ width: `${stepPct}%` }} />
            </div>
            <div className="text-muted mt-1" style={{ fontSize: 11 }}>{stepPct}% of {stepGoal.toLocaleString()} goal</div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="saas-card p-3 h-100">
            <div className="small text-muted d-flex align-items-center gap-1 mb-1">
              <Timer size={15} className="text-success" /> Active Minutes
            </div>
            <div className="fs-3 fw-bold">{form.activeMinutes || 0} min</div>
            <div className="text-muted small">Workout: {form.workoutDurationMinutes || 0} min</div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="saas-card p-3 h-100">
            <div className="small text-muted d-flex align-items-center gap-1 mb-1">
              <Flame size={15} className="text-warning" /> Distance Covered
            </div>
            <div className="fs-3 fw-bold">{Number(form.distanceKm || 0).toFixed(1)} km</div>
            <div className="text-muted small">{form.workoutType || 'Movement'}</div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="saas-card p-3 h-100">
            <div className="small text-muted d-flex align-items-center gap-1 mb-1">
              <Sparkles size={15} className="text-info" /> Recovery & Mind
            </div>
            <div className="fs-3 fw-bold">{(Number(form.meditationMinutes) || 0) + (Number(form.stretchingMinutes) || 0)} min</div>
            <div className="text-muted small">Meditation + Stretch</div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        {/* Manual Log Form */}
        <div className="col-lg-7">
          <div className="saas-card p-4">
            <h5 className="fw-bold mb-3">Update Today's Movement Log</h5>
            <form onSubmit={handleSave} className="row g-3">
              <div className="col-sm-4">
                <label className="form-label small fw-semibold">Steps</label>
                <input
                  type="number"
                  min={0}
                  className="form-control"
                  value={form.steps}
                  onChange={(e) => setForm({ ...form, steps: Number(e.target.value) || 0 })}
                />
              </div>
              <div className="col-sm-4">
                <label className="form-label small fw-semibold">Distance (km)</label>
                <input
                  type="number"
                  step="0.1"
                  min={0}
                  className="form-control"
                  value={form.distanceKm}
                  onChange={(e) => setForm({ ...form, distanceKm: Number(e.target.value) || 0 })}
                />
              </div>
              <div className="col-sm-4">
                <label className="form-label small fw-semibold">Active Minutes</label>
                <input
                  type="number"
                  min={0}
                  className="form-control"
                  value={form.activeMinutes}
                  onChange={(e) => setForm({ ...form, activeMinutes: Number(e.target.value) || 0 })}
                />
              </div>
              <div className="col-sm-6">
                <label className="form-label small fw-semibold">Workout Type</label>
                <select
                  className="form-select"
                  value={form.workoutType}
                  onChange={(e) => setForm({ ...form, workoutType: e.target.value })}
                >
                  <option value="Brisk Walk">Brisk Walk</option>
                  <option value="Running / Jogging">Running / Jogging</option>
                  <option value="Yoga / Mobility">Yoga / Mobility</option>
                  <option value="Strength Training">Strength Training</option>
                  <option value="Cycling">Cycling</option>
                  <option value="Rest / Light Recovery">Rest / Light Recovery</option>
                </select>
              </div>
              <div className="col-sm-6">
                <label className="form-label small fw-semibold">Workout Duration (min)</label>
                <input
                  type="number"
                  min={0}
                  className="form-control"
                  value={form.workoutDurationMinutes}
                  onChange={(e) => setForm({ ...form, workoutDurationMinutes: Number(e.target.value) || 0 })}
                />
              </div>
              <div className="col-sm-6">
                <label className="form-label small fw-semibold">Meditation (min)</label>
                <input
                  type="number"
                  min={0}
                  className="form-control"
                  value={form.meditationMinutes}
                  onChange={(e) => setForm({ ...form, meditationMinutes: Number(e.target.value) || 0 })}
                />
              </div>
              <div className="col-sm-6">
                <label className="form-label small fw-semibold">Stretching (min)</label>
                <input
                  type="number"
                  min={0}
                  className="form-control"
                  value={form.stretchingMinutes}
                  onChange={(e) => setForm({ ...form, stretchingMinutes: Number(e.target.value) || 0 })}
                />
              </div>
              <div className="col-12">
                <label className="form-label small fw-semibold">Notes</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="How did your energy feel today?"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                />
              </div>
              <div className="col-12">
                <button type="submit" className="btn btn-primary rounded-pill px-4 fw-semibold" disabled={saving}>
                  <Save size={15} className="me-1" /> {saving ? 'Saving...' : 'Save Today’s Log'}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* History */}
        <div className="col-lg-5">
          <div className="saas-card p-4 h-100">
            <h5 className="fw-bold mb-3">Recent Activity History</h5>
            {data?.history && data.history.length > 0 ? (
              <div className="d-flex flex-column gap-2">
                {data.history.map((h) => (
                  <div key={h.id} className="p-2 rounded-3 bg-light border d-flex justify-content-between align-items-center small">
                    <div>
                      <div className="fw-semibold">{h.logDate} • {h.workoutType || 'Daily Movement'}</div>
                      <div className="text-muted">
                        {h.steps.toLocaleString()} steps • {h.activeMinutes} active min • {h.distanceKm} km
                      </div>
                    </div>
                    <span className="badge rounded-pill text-bg-light border">Manual</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-muted small">No movement logs yet. Save your first entry on the left!</div>
            )}
          </div>
        </div>
      </div>
    </div>
    </AppLayout>
  );
}
