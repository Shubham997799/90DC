import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Trash2, BookOpen } from 'lucide-react';
import AppLayout from '../layouts/AppLayout';
import { challengeService, journalService } from '../services/domainServices';
import { useToast } from '../context/ToastContext';

export default function JournalPage() {
  const [entries, setEntries] = useState([]);
  const [challenges, setChallenges] = useState([]);
  const [form, setForm] = useState({
    journalDate: new Date().toISOString().slice(0, 10),
    challengeId: '',
    mood: 'Motivated',
    experience: '',
    achieved: '',
    learned: '',
    improveTomorrow: '',
  });
  const { addToast } = useToast();

  const load = useCallback(async () => {
    const [jList, chList] = await Promise.all([journalService.getAll(), challengeService.getAll('ALL')]);
    setEntries(jList);
    setChallenges(chList);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await journalService.create(form);
      addToast('Journal entry saved!');
      setForm({ ...form, experience: '', achieved: '', learned: '', improveTomorrow: '' });
      load();
    } catch {
      addToast('Failed to save journal', 'error');
    }
  };

  const handleDelete = async (id) => {
    await journalService.remove(id);
    addToast('Entry deleted');
    load();
  };

  return (
    <AppLayout title="Daily Journal">
      <div className="row g-4">
        <div className="col-12 col-lg-5">
          <div className="saas-card">
            <h5 className="fw-bold mb-3">Write Today's Reflection</h5>
            <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
              <div className="row g-2">
                <div className="col-6">
                  <label className="form-label small fw-semibold">Date</label>
                  <input type="date" className="form-control" value={form.journalDate} onChange={(e) => setForm({ ...form, journalDate: e.target.value })} required />
                </div>
                <div className="col-6">
                  <label className="form-label small fw-semibold">Mood</label>
                  <select className="form-select" value={form.mood} onChange={(e) => setForm({ ...form, mood: e.target.value })}>
                    <option value="Motivated">Motivated</option>
                    <option value="Energized">Energized</option>
                    <option value="Focused">Focused</option>
                    <option value="Grateful">Grateful</option>
                    <option value="Challenged">Challenged</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="form-label small fw-semibold">Challenge (Optional)</label>
                <select className="form-select" value={form.challengeId} onChange={(e) => setForm({ ...form, challengeId: e.target.value })}>
                  <option value="">General Reflection</option>
                  {challenges.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="form-label small fw-semibold">Today's Experience</label>
                <textarea className="form-control" rows={2} value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })} required />
              </div>
              <div>
                <label className="form-label small fw-semibold">What I Achieved</label>
                <textarea className="form-control" rows={2} value={form.achieved} onChange={(e) => setForm({ ...form, achieved: e.target.value })} />
              </div>
              <div>
                <label className="form-label small fw-semibold">What I Learned</label>
                <textarea className="form-control" rows={2} value={form.learned} onChange={(e) => setForm({ ...form, learned: e.target.value })} />
              </div>
              <div>
                <label className="form-label small fw-semibold">What I Can Improve Tomorrow</label>
                <textarea className="form-control" rows={2} value={form.improveTomorrow} onChange={(e) => setForm({ ...form, improveTomorrow: e.target.value })} />
              </div>
              <button type="submit" className="btn btn-primary"><Plus size={16} /> Save Journal Entry</button>
            </form>
          </div>
        </div>

        <div className="col-12 col-lg-7">
          <h5 className="fw-bold mb-3">Previous Entries ({entries.length})</h5>
          {entries.length === 0 ? (
            <div className="saas-card text-center py-5">
              <BookOpen size={32} className="mb-2 text-muted" />
              <p className="small mb-0 text-muted">No journal entries yet. Write your first reflection!</p>
            </div>
          ) : (
            <div className="d-flex flex-column gap-3">
              {entries.map((e) => (
                <div key={e.id} className="saas-card">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <div>
                      <span className="fw-bold">{e.journalDate}</span>
                      <span className="badge rounded-pill ms-2" style={{ background: 'var(--primary-soft)', color: 'var(--primary)' }}>{e.mood}</span>
                      {e.challengeName && <div className="small text-muted mt-1">{e.challengeName}</div>}
                    </div>
                    <button type="button" onClick={() => handleDelete(e.id)} className="btn btn-sm btn-outline-danger border-0">
                      <Trash2 size={16} />
                    </button>
                  </div>
                  {e.experience && <p className="small mb-2">{e.experience}</p>}
                  {e.achieved && <div className="small mb-1"><strong>Achieved:</strong> {e.achieved}</div>}
                  {e.learned && <div className="small mb-1"><strong>Learned:</strong> {e.learned}</div>}
                  {e.improveTomorrow && <div className="small" style={{ color: 'var(--text-muted)' }}><strong>Improve tomorrow:</strong> {e.improveTomorrow}</div>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
