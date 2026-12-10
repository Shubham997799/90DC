import React, { useEffect, useState, useCallback } from 'react';
import { Utensils, Droplets, ShieldAlert, Plus, CheckCircle2, ExternalLink } from 'lucide-react';
import AppLayout from '../layouts/AppLayout';
import { wellnessService } from '../services/domainServices';
import { useToast } from '../context/ToastContext';

export default function NutritionPage() {
  const [dietFilter, setDietFilter] = useState('');
  const [data, setData] = useState(null);
  const [hydration, setHydration] = useState({ todayWaterMl: 0, targetMl: 2500 });
  const [mealForm, setMealForm] = useState({
    mealSlot: 'BREAKFAST',
    title: '',
    foodGroups: 'Whole grains, protein, vegetables',
    dietaryType: 'VEGETARIAN',
    notes: '',
  });
  const [loading, setLoading] = useState(true);
  const [savingMeal, setSavingMeal] = useState(false);
  const { addToast } = useToast();

  const loadAll = useCallback(async (diet) => {
    try {
      const [nutRes, hydRes] = await Promise.all([
        wellnessService.getNutrition(diet || undefined),
        wellnessService.getHydration(),
      ]);
      setData(nutRes);
      setHydration(hydRes);
      if (!diet && nutRes?.dietaryPreference) {
        setMealForm((f) => ({ ...f, dietaryType: nutRes.dietaryPreference }));
      }
    } catch {
      addToast('Failed to load nutrition module', 'danger');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadAll(dietFilter);
  }, [dietFilter, loadAll]);

  const handleAddWater = async (ml) => {
    try {
      const res = await wellnessService.addHydration(ml);
      setHydration((prev) => ({ ...prev, todayWaterMl: res.todayWaterMl, targetMl: res.targetMl }));
      addToast(`Added +${ml} ml water!`);
    } catch {
      addToast('Could not log hydration', 'danger');
    }
  };

  const handleLogMeal = async (e) => {
    e.preventDefault();
    if (!mealForm.title.trim()) return;
    setSavingMeal(true);
    try {
      await wellnessService.logMeal(mealForm);
      addToast('Meal logged!');
      setMealForm((f) => ({ ...f, title: '', notes: '' }));
      loadAll(dietFilter);
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to log meal', 'danger');
    } finally {
      setSavingMeal(false);
    }
  };

  const waterPct = hydration.targetMl > 0 ? Math.min(100, Math.round((hydration.todayWaterMl / hydration.targetMl) * 100)) : 0;

  return (
    <AppLayout title="Nutrition & Hydration">
    <div className="container-fluid px-0">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1">Nutrition, Meal Ideas & Hydration</h2>
          <p className="text-muted small mb-0">
            Guideline-informed meal ideas based on published ICMR-NIN 2024 and WHO Healthy Diet recommendations.
          </p>
        </div>
        <div className="btn-group">
          {[
            { code: '', label: 'My Default' },
            { code: 'VEGETARIAN', label: 'Vegetarian' },
            { code: 'EGGETARIAN', label: 'Eggetarian' },
            { code: 'VEGAN', label: 'Vegan' },
            { code: 'NON_VEG', label: 'Non-Veg' },
          ].map((d) => (
            <button
              key={d.label}
              type="button"
              onClick={() => setDietFilter(d.code)}
              className={`btn btn-sm ${dietFilter === d.code ? 'btn-success' : 'btn-outline-secondary'}`}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      {/* Guidance & Safety Disclaimer */}
      <div className="alert alert-light border d-flex flex-wrap justify-content-between align-items-center gap-2 small mb-4">
        <div className="d-flex align-items-start gap-2">
          <ShieldAlert size={18} className="text-warning flex-shrink-0 mt-1" />
          <span>
            <strong>Educational Guidance Only:</strong> {data?.guidanceNotice || 'Guideline-informed meal ideas based on published ICMR-NIN and WHO recommendations. Not officially certified or a clinical diet prescription.'}
          </span>
        </div>
        <div className="d-flex gap-3">
          <a href="https://www.nin.res.in/dietaryguidelines/" target="_blank" rel="noreferrer" className="text-decoration-none fw-semibold">
            ICMR-NIN 2024 <ExternalLink size={12} />
          </a>
          <a href="https://www.who.int/news-room/fact-sheets/detail/healthy-diet" target="_blank" rel="noreferrer" className="text-decoration-none fw-semibold">
            WHO Healthy Diet <ExternalLink size={12} />
          </a>
        </div>
      </div>

      <div className="row g-4 mb-4">
        {/* Hydration Tracker Card */}
        <div className="col-lg-5">
          <div className="saas-card p-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold mb-0 d-flex align-items-center gap-2">
                <Droplets size={19} className="text-info" /> Today's Hydration
              </h5>
              <span className="badge rounded-pill text-bg-info text-white">{waterPct}%</span>
            </div>
            <div className="display-6 fw-bold mb-1">
              {hydration.todayWaterMl} <span className="fs-6 text-muted fw-normal">/ {hydration.targetMl} ml</span>
            </div>
            <div className="progress mb-3" style={{ height: 10 }}>
              <div className="progress-bar bg-info" style={{ width: `${waterPct}%` }} />
            </div>
            <div className="d-flex gap-2 flex-wrap">
              <button type="button" className="btn btn-outline-info btn-sm rounded-pill px-3" onClick={() => handleAddWater(250)}>
                +250 ml Glass
              </button>
              <button type="button" className="btn btn-outline-info btn-sm rounded-pill px-3" onClick={() => handleAddWater(500)}>
                +500 ml Bottle
              </button>
              <button type="button" className="btn btn-info text-white btn-sm rounded-pill px-3" onClick={() => handleAddWater(750)}>
                +750 ml Flask
              </button>
            </div>
          </div>
        </div>

        {/* Log Meal Form */}
        <div className="col-lg-7">
          <div className="saas-card p-4 h-100">
            <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
              <Utensils size={18} className="text-success" /> Log a Meal
            </h5>
            <form onSubmit={handleLogMeal} className="row g-2">
              <div className="col-sm-4">
                <select
                  className="form-select form-select-sm"
                  value={mealForm.mealSlot}
                  onChange={(e) => setMealForm({ ...mealForm, mealSlot: e.target.value })}
                >
                  <option value="BREAKFAST">Breakfast</option>
                  <option value="LUNCH">Lunch</option>
                  <option value="DINNER">Dinner</option>
                  <option value="SNACK">Snack</option>
                </select>
              </div>
              <div className="col-sm-8">
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="e.g., Dal, brown rice, palak sabzi & curd"
                  value={mealForm.title}
                  onChange={(e) => setMealForm({ ...mealForm, title: e.target.value })}
                  required
                />
              </div>
              <div className="col-sm-6">
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Food groups (e.g., Pulses, greens, whole grain)"
                  value={mealForm.foodGroups}
                  onChange={(e) => setMealForm({ ...mealForm, foodGroups: e.target.value })}
                />
              </div>
              <div className="col-sm-6 d-flex gap-2">
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Optional notes"
                  value={mealForm.notes}
                  onChange={(e) => setMealForm({ ...mealForm, notes: e.target.value })}
                />
                <button type="submit" className="btn btn-success btn-sm px-3 text-nowrap" disabled={savingMeal}>
                  <Plus size={14} /> Log
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Guideline-Informed Meal Ideas */}
      <h5 className="fw-bold mb-3">Meal Ideas ({data?.dietaryPreference || 'ALL'})</h5>
      {loading ? (
        <div className="text-muted py-4">Loading meal ideas...</div>
      ) : (
        <div className="row g-3 mb-4">
          {(data?.mealIdeas || []).map((idea) => (
            <div className="col-md-6 col-xl-4" key={idea.id}>
              <div className="saas-card p-3 h-100">
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <span className="badge rounded-pill text-bg-success">{idea.mealSlot}</span>
                  <span className="small text-muted">{idea.regionalFocus}</span>
                </div>
                <h6 className="fw-bold mb-1">{idea.title}</h6>
                <div className="small text-primary mb-1">{idea.foodGroups}</div>
                <p className="small text-muted mb-2">{idea.guidanceNote}</p>
                <button
                  type="button"
                  className="btn btn-outline-success btn-sm rounded-pill"
                  onClick={() =>
                    setMealForm((f) => ({
                      ...f,
                      mealSlot: idea.mealSlot,
                      title: idea.title,
                      foodGroups: idea.foodGroups,
                      dietaryType: idea.dietaryType,
                    }))
                  }
                >
                  Use in Meal Log
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Recent Logged Meals */}
      {data?.recentMeals && data.recentMeals.length > 0 && (
        <div className="saas-card p-4">
          <h6 className="fw-bold mb-3">Recently Logged Meals</h6>
          <div className="d-flex flex-column gap-2">
            {data.recentMeals.slice(0, 8).map((m) => (
              <div key={m.id} className="d-flex justify-content-between align-items-center border-bottom pb-2 small">
                <div className="d-flex align-items-center gap-2">
                  <CheckCircle2 size={15} className="text-success" />
                  <span className="badge text-bg-light border">{m.mealSlot}</span>
                  <span className="fw-semibold">{m.title}</span>
                </div>
                <span className="text-muted">{m.logDate}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
    </AppLayout>
  );
}
