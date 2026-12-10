import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Save, ArrowLeft } from 'lucide-react';
import AppLayout from '../layouts/AppLayout';
import IconMapper from '../components/IconMapper';
import { categoryService, challengeService } from '../services/domainServices';
import { useToast } from '../context/ToastContext';

const ICONS = ['Target', 'Code2', 'Dumbbell', 'HeartPulse', 'BookOpen', 'GraduationCap', 'Briefcase', 'Zap', 'Sparkles', 'Wallet'];

export default function ChallengeFormPage() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    name: '',
    description: '',
    categoryId: '',
    startDate: new Date().toISOString().slice(0, 10),
    durationDays: 90,
    icon: 'Target',
    personalGoal: '',
    dailyTarget: 1,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    categoryService.getAll().then((cats) => {
      setCategories(cats);
      if (!isEdit && cats.length > 0) {
        setForm((f) => ({ ...f, categoryId: cats[0].id }));
      }
    });
    if (isEdit) {
      challengeService.getOne(id).then((ch) => {
        setForm({
          name: ch.name,
          description: ch.description || '',
          categoryId: ch.categoryId,
          startDate: ch.startDate,
          durationDays: ch.durationDays,
          icon: ch.icon || 'Target',
          personalGoal: ch.personalGoal || '',
          dailyTarget: ch.dailyTarget || 1,
        });
      });
    }
  }, [id, isEdit]);

  const computedEndDate = (() => {
    if (!form.startDate || !form.durationDays) return '';
    const d = new Date(form.startDate);
    d.setDate(d.getDate() + Number(form.durationDays) - 1);
    return d.toISOString().slice(0, 10);
  })();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (isEdit) {
        await challengeService.update(id, form);
        addToast('Challenge updated!');
        navigate(`/app/challenges/${id}`);
      } else {
        const created = await challengeService.create(form);
        addToast('Challenge created! Let’s add your daily tasks.');
        navigate(`/app/challenges/${created.id}`);
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to save challenge', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppLayout title={isEdit ? 'Edit Challenge' : 'Create Challenge'}>
      <div className="mb-3">
        <button type="button" onClick={() => navigate(-1)} className="btn btn-sm btn-outline-secondary">
          <ArrowLeft size={16} /> Back
        </button>
      </div>

      <div className="saas-card" style={{ maxWidth: 780 }}>
        <h4 className="fw-bold mb-1">{isEdit ? 'Edit Challenge' : 'Launch a New 90-Day Challenge'}</h4>
        <p className="small mb-4" style={{ color: 'var(--text-muted)' }}>
          Define your commitment, timeline, and daily target.
        </p>

        <form onSubmit={handleSubmit} className="row g-3">
          <div className="col-12">
            <label className="form-label small fw-semibold">Challenge Name</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g., Become a Better Developer – 90 Days"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>

          <div className="col-12 col-md-6">
            <label className="form-label small fw-semibold">Category</label>
            <select
              className="form-select"
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: Number(e.target.value) })}
              required
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="col-12 col-md-6">
            <label className="form-label small fw-semibold">Daily Target (tasks/day)</label>
            <input
              type="number"
              min={1}
              max={20}
              className="form-control"
              value={form.dailyTarget}
              onChange={(e) => setForm({ ...form, dailyTarget: Number(e.target.value) })}
            />
          </div>

          <div className="col-12 col-md-4">
            <label className="form-label small fw-semibold">Start Date</label>
            <input
              type="date"
              className="form-control"
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
              disabled={isEdit}
              required
            />
          </div>

          <div className="col-12 col-md-4">
            <label className="form-label small fw-semibold">Duration (Days)</label>
            <input
              type="number"
              min={1}
              max={365}
              className="form-control"
              value={form.durationDays}
              onChange={(e) => setForm({ ...form, durationDays: Number(e.target.value) })}
              disabled={isEdit}
              required
            />
          </div>

          <div className="col-12 col-md-4">
            <label className="form-label small fw-semibold">End Date (Auto)</label>
            <input type="text" className="form-control" value={computedEndDate} disabled />
          </div>

          <div className="col-12">
            <label className="form-label small fw-semibold">Personal Goal</label>
            <input
              type="text"
              className="form-control"
              placeholder="What does success look like on Day 90?"
              value={form.personalGoal}
              onChange={(e) => setForm({ ...form, personalGoal: e.target.value })}
            />
          </div>

          <div className="col-12">
            <label className="form-label small fw-semibold">Description</label>
            <textarea
              className="form-control"
              rows={3}
              placeholder="Describe your motivation and rules..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div className="col-12">
            <label className="form-label small fw-semibold">Challenge Icon</label>
            <div className="d-flex flex-wrap gap-2">
              {ICONS.map((ic) => (
                <button
                  key={ic}
                  type="button"
                  onClick={() => setForm({ ...form, icon: ic })}
                  className={`btn ${form.icon === ic ? 'btn-primary' : 'btn-outline-secondary'}`}
                  style={{ width: 46, height: 46, padding: 0 }}
                >
                  <IconMapper name={ic} size={20} />
                </button>
              ))}
            </div>
          </div>

          <div className="col-12 pt-2">
            <button type="submit" className="btn btn-primary px-4" disabled={saving}>
              <Save size={18} /> {saving ? 'Saving...' : isEdit ? 'Update Challenge' : 'Create Challenge'}
            </button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
