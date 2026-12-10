import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Flame, ArrowRight, ArrowLeft, CheckCircle2, Sparkles, ShieldAlert } from 'lucide-react';
import { wellnessService, templateService } from '../services/domainServices';
import { useToast } from '../context/ToastContext';

const STEPS = [
  'Primary Goal',
  'Fitness Level',
  'Daily Movement',
  'Hydration Goal',
  'Dietary Preference',
  'Regional Cuisine',
  'Allergies & Notes',
  'Launch Challenge',
];

export default function OnboardingPage() {
  const [step, setStep] = useState(0);
  const [prefs, setPrefs] = useState({
    wellnessGoals: 'Fitness, consistency, and balanced nutrition',
    difficultyLevel: 'BEGINNER',
    dailyStepGoal: 8000,
    dailyWaterGoalMl: 2500,
    dietaryPreference: 'VEGETARIAN',
    regionalCuisine: 'Pan-Indian',
    allergies: '',
  });
  const [templates, setTemplates] = useState([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState(null);
  const [saving, setSaving] = useState(false);
  const { addToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    templateService.getAll().then((list) => {
      const items = list || [];
      setTemplates(items);
      if (items.length > 0) setSelectedTemplateId(items[0].id);
    }).catch(() => {});
  }, []);

  const finishOnboarding = async (launchTemplate) => {
    setSaving(true);
    try {
      await wellnessService.savePreferences(prefs);
      if (launchTemplate && selectedTemplateId) {
        await templateService.launch(selectedTemplateId);
        addToast('Preferences saved & first challenge launched!');
      } else {
        addToast('Welcome! Your wellness preferences are saved.');
      }
      navigate('/app/dashboard', { replace: true });
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not save onboarding settings', 'danger');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center p-3 p-md-5" style={{ background: 'linear-gradient(135deg, #f8fafc 0%, #eef2ff 100%)' }}>
      <div className="saas-card p-4 p-md-5 bg-white w-100" style={{ maxWidth: 680 }}>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div className="d-flex align-items-center gap-2">
            <div className="d-flex align-items-center justify-content-center rounded-3 text-white" style={{ width: 36, height: 36, background: 'linear-gradient(135deg, #2563eb, #7c3aed)' }}>
              <Flame size={19} />
            </div>
            <div>
              <h5 className="fw-bold mb-0">Personalize Your 90DC Journey</h5>
              <span className="small text-muted">Step {step + 1} of {STEPS.length}: {STEPS[step]}</span>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-link btn-sm text-muted text-decoration-none"
            onClick={() => navigate('/app/dashboard')}
          >
            Skip for now
          </button>
        </div>

        <div className="progress mb-4" style={{ height: 6 }}>
          <div
            className="progress-bar"
            style={{ width: `${Math.round(((step + 1) / STEPS.length) * 100)}%`, background: 'linear-gradient(90deg, #2563eb, #7c3aed)' }}
          />
        </div>

        {/* Step Bodies */}
        <div className="py-2" style={{ minHeight: 220 }}>
          {step === 0 && (
            <div>
              <h4 className="fw-bold mb-2">What is your main 90-day focus?</h4>
              <p className="small text-muted mb-3">Select or customize your primary objective.</p>
              <div className="d-flex flex-wrap gap-2 mb-3">
                {[
                  'Fitness & daily movement',
                  'Mindfulness & stress recovery',
                  'Balanced nutrition & hydration',
                  'Coding, reading & career growth',
                ].map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setPrefs({ ...prefs, wellnessGoals: g })}
                    className={`btn btn-sm rounded-pill px-3 ${prefs.wellnessGoals === g ? 'btn-primary' : 'btn-outline-secondary'}`}
                  >
                    {g}
                  </button>
                ))}
              </div>
              <input
                type="text"
                className="form-control"
                value={prefs.wellnessGoals}
                onChange={(e) => setPrefs({ ...prefs, wellnessGoals: e.target.value })}
                placeholder="Write your custom 90-day goal"
              />
            </div>
          )}

          {step === 1 && (
            <div>
              <h4 className="fw-bold mb-2">Choose your starting fitness level</h4>
              <p className="small text-muted mb-3">You can adjust intensity anytime and always take scheduled rest days.</p>
              <div className="row g-3">
                {[
                  { code: 'BEGINNER', label: 'Beginner', desc: 'Gentle 15–25 min walks, mobility & starter habits' },
                  { code: 'INTERMEDIATE', label: 'Intermediate', desc: '30–45 min workouts, structured strength & cardio' },
                  { code: 'ADVANCED', label: 'Advanced', desc: 'Consistent high-output training + recovery blocks' },
                ].map((lvl) => (
                  <div className="col-md-4" key={lvl.code}>
                    <button
                      type="button"
                      onClick={() => setPrefs({ ...prefs, difficultyLevel: lvl.code })}
                      className={`btn w-100 h-100 text-start p-3 rounded-4 border ${prefs.difficultyLevel === lvl.code ? 'border-primary bg-primary-subtle' : 'bg-light'}`}
                    >
                      <div className="fw-bold mb-1">{lvl.label}</div>
                      <div className="small text-muted">{lvl.desc}</div>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h4 className="fw-bold mb-2">Set your daily step target</h4>
              <p className="small text-muted mb-3">Sustainable daily movement beats occasional overexertion.</p>
              <div className="d-flex gap-2 flex-wrap mb-3">
                {[5000, 7500, 8000, 10000].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setPrefs({ ...prefs, dailyStepGoal: v })}
                    className={`btn rounded-pill px-3 ${prefs.dailyStepGoal === v ? 'btn-primary' : 'btn-outline-secondary'}`}
                  >
                    {v.toLocaleString()} steps
                  </button>
                ))}
              </div>
              <input
                type="number"
                className="form-control"
                min={1000}
                max={30000}
                value={prefs.dailyStepGoal}
                onChange={(e) => setPrefs({ ...prefs, dailyStepGoal: Number(e.target.value) || 8000 })}
              />
            </div>
          )}

          {step === 3 && (
            <div>
              <h4 className="fw-bold mb-2">Set your daily hydration target (ml)</h4>
              <p className="small text-muted mb-3">Adjust based on climate, body needs, and activity level.</p>
              <div className="d-flex gap-2 flex-wrap mb-3">
                {[2000, 2500, 3000, 3500].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setPrefs({ ...prefs, dailyWaterGoalMl: v })}
                    className={`btn rounded-pill px-3 ${prefs.dailyWaterGoalMl === v ? 'btn-info text-white' : 'btn-outline-secondary'}`}
                  >
                    {(v / 1000).toFixed(1)} L ({v} ml)
                  </button>
                ))}
              </div>
              <input
                type="number"
                className="form-control"
                min={500}
                max={6000}
                step={100}
                value={prefs.dailyWaterGoalMl}
                onChange={(e) => setPrefs({ ...prefs, dailyWaterGoalMl: Number(e.target.value) || 2500 })}
              />
            </div>
          )}

          {step === 4 && (
            <div>
              <h4 className="fw-bold mb-2">Dietary preference</h4>
              <p className="small text-muted mb-3">Used to tailor educational ICMR-NIN & WHO-informed meal ideas.</p>
              <div className="row g-2">
                {[
                  { code: 'VEGETARIAN', label: 'Vegetarian' },
                  { code: 'EGGETARIAN', label: 'Eggetarian' },
                  { code: 'VEGAN', label: 'Vegan' },
                  { code: 'NON_VEG', label: 'Non-Vegetarian' },
                ].map((d) => (
                  <div className="col-6" key={d.code}>
                    <button
                      type="button"
                      onClick={() => setPrefs({ ...prefs, dietaryPreference: d.code })}
                      className={`btn w-100 p-3 rounded-3 border fw-semibold ${prefs.dietaryPreference === d.code ? 'btn-success text-white' : 'bg-light'}`}
                    >
                      {d.label}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 5 && (
            <div>
              <h4 className="fw-bold mb-2">Preferred regional cuisine</h4>
              <p className="small text-muted mb-3">Choose what feels natural in your home kitchen.</p>
              <div className="d-flex flex-wrap gap-2">
                {['Pan-Indian', 'North Indian', 'South Indian', 'West Indian', 'Mediterranean / Global'].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setPrefs({ ...prefs, regionalCuisine: c })}
                    className={`btn rounded-pill px-3 ${prefs.regionalCuisine === c ? 'btn-primary' : 'btn-outline-secondary'}`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 6 && (
            <div>
              <h4 className="fw-bold mb-2">Food allergies or safety notes (optional)</h4>
              <p className="small text-muted mb-3">Leave blank if none. Never share sensitive clinical records unless needed.</p>
              <input
                type="text"
                className="form-control mb-3"
                value={prefs.allergies}
                onChange={(e) => setPrefs({ ...prefs, allergies: e.target.value })}
                placeholder="e.g., Peanuts, lactose, gluten"
              />
              <div className="alert alert-light border small d-flex gap-2 align-items-start mb-0">
                <ShieldAlert size={18} className="text-warning flex-shrink-0 mt-1" />
                <span>
                  90DC wellness & nutrition tools are educational habit trackers. Consult a qualified doctor or registered dietitian if you have medical conditions, injuries, or therapeutic dietary needs.
                </span>
              </div>
            </div>
          )}

          {step === 7 && (
            <div>
              <h4 className="fw-bold mb-2">Pick your starter challenge (optional)</h4>
              <p className="small text-muted mb-3">Launch a system template right away or start on your dashboard.</p>
              <div className="d-flex flex-column gap-2" style={{ maxHeight: 210, overflowY: 'auto' }}>
                {templates.slice(0, 5).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelectedTemplateId(t.id)}
                    className={`btn text-start p-3 rounded-3 border d-flex justify-content-between align-items-center ${selectedTemplateId === t.id ? 'border-primary bg-primary-subtle' : 'bg-light'}`}
                  >
                    <div>
                      <div className="fw-bold small">{t.title}</div>
                      <div className="text-muted" style={{ fontSize: 12 }}>
                        {t.durationDays} days • {t.difficulty || 'BEGINNER'} • {t.categoryName}
                      </div>
                    </div>
                    {selectedTemplateId === t.id && <CheckCircle2 size={18} className="text-primary" />}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer Controls */}
        <div className="d-flex justify-content-between align-items-center pt-3 border-top mt-3">
          <button
            type="button"
            className="btn btn-outline-secondary rounded-pill px-3"
            disabled={step === 0 || saving}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
          >
            <ArrowLeft size={15} className="me-1" /> Back
          </button>

          {step < STEPS.length - 1 ? (
            <button
              type="button"
              className="btn btn-primary rounded-pill px-4 fw-semibold"
              onClick={() => setStep((s) => s + 1)}
            >
              Next <ArrowRight size={15} className="ms-1" />
            </button>
          ) : (
            <div className="d-flex gap-2">
              <button
                type="button"
                className="btn btn-outline-primary rounded-pill px-3"
                disabled={saving}
                onClick={() => finishOnboarding(false)}
              >
                Go to Dashboard
              </button>
              <button
                type="button"
                className="btn btn-primary rounded-pill px-4 fw-semibold"
                disabled={saving || !selectedTemplateId}
                onClick={() => finishOnboarding(true)}
              >
                <Sparkles size={15} className="me-1" /> {saving ? 'Launching...' : 'Launch & Finish'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
