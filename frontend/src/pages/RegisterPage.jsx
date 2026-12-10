import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Flame, Eye, EyeOff, ArrowRight, CheckCircle2, ArrowLeft } from 'lucide-react';
import { authService } from '../services/domainServices';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import VerificationStatusCard from '../components/auth/VerificationStatusCard';

export default function RegisterPage() {
  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirmPassword: '' });
  const [acceptedTerms, setAcceptedTerms] = useState(true);
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [verifyMeta, setVerifyMeta] = useState(null);
  const { loginSuccess } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!acceptedTerms) {
      setError('Please accept the terms and wellness guidance notice to continue.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      const data = await authService.register(form);
      if (data.verificationRequired || !data.token) {
        setVerifyMeta({
          email: data.user?.email || form.email,
          remainingSeconds: data.remainingSeconds ?? 0,
          deliveryStatus: data.deliveryStatus || 'ACCEPTED',
          emailMasked: data.emailMasked || '',
        });
        addToast('Account created! Check your verification status.');
      } else {
        loginSuccess(data);
        addToast('Account created! Let’s personalize your 90-day plan.');
        navigate('/app/onboarding', { replace: true });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 row g-0" style={{ background: '#f8fafc' }}>
      {/* Left Visual Column */}
      <div className="col-lg-6 d-none d-lg-flex position-relative overflow-hidden bg-dark text-white p-5 flex-column justify-content-between">
        <img
          src="/images/yoga-mindfulness.jpg"
          alt="Mindfulness and healthy routine"
          className="position-absolute top-0 start-0 w-100 h-100 object-fit-cover"
          style={{ opacity: 0.45 }}
        />
        <div
          className="position-absolute top-0 start-0 w-100 h-100"
          style={{ background: 'linear-gradient(160deg, rgba(15,23,42,0.78) 0%, rgba(16,185,129,0.45) 100%)' }}
        />
        <div className="position-relative z-1 d-flex align-items-center justify-content-between">
          <Link to="/" className="d-flex align-items-center gap-2 text-white text-decoration-none">
            <div className="d-flex align-items-center justify-content-center rounded-3" style={{ width: 40, height: 40, background: 'linear-gradient(135deg, #2563eb, #7c3aed)' }}>
              <Flame size={22} />
            </div>
            <span className="fw-bold fs-4">90DC</span>
          </Link>
          <Link to="/" className="btn btn-sm btn-outline-light rounded-pill px-3">
            <ArrowLeft size={14} className="me-1" /> Back to Home
          </Link>
        </div>

        <div className="position-relative z-1" style={{ maxWidth: 460 }}>
          <span className="badge rounded-pill bg-white text-success fw-semibold mb-3 px-3 py-2">
            FREE PLAN • ₹0 FOREVER TO START
          </span>
          <h1 className="display-6 fw-extrabold mb-3">Design your next 90 days in 2 minutes.</h1>
          <p className="text-white-50 mb-4">
            After signing up, our guided onboarding helps you choose your fitness level, dietary preference, and first challenge.
          </p>
          <div className="d-flex flex-column gap-2 small">
            <div className="d-flex align-items-center gap-2">
              <CheckCircle2 size={16} className="text-info" /> Beginner-friendly templates with safety guidance
            </div>
            <div className="d-flex align-items-center gap-2">
              <CheckCircle2 size={16} className="text-info" /> ICMR-NIN & WHO-informed daily meal ideas
            </div>
            <div className="d-flex align-items-center gap-2">
              <CheckCircle2 size={16} className="text-info" /> Export or delete your data anytime
            </div>
          </div>
        </div>
      </div>

      {/* Right Registration Form */}
      <div className="col-lg-6 d-flex align-items-center justify-content-center p-4 p-md-5">
        <div className="saas-card p-4 p-md-5 w-100 bg-white" style={{ maxWidth: 470 }}>
          <div className="d-flex d-lg-none justify-content-between align-items-center mb-3">
            <Link to="/" className="text-decoration-none fw-bold d-flex align-items-center gap-2 text-dark">
              <Flame size={20} className="text-primary" /> 90DC
            </Link>
            <Link to="/" className="small text-decoration-none">Home</Link>
          </div>

          <div className="mb-4">
            <h3 className="fw-bold mb-1">Start Your 90 Days</h3>
            <p className="small text-muted mb-0">Create your free account — no card required</p>
          </div>

          {error && <div className="alert alert-danger py-2 small">{error}</div>}

          {verifyMeta ? (
            <VerificationStatusCard
              email={verifyMeta.email}
              initialRemainingSeconds={verifyMeta.remainingSeconds}
              initialDeliveryStatus={verifyMeta.deliveryStatus}
              initialMaskedEmail={verifyMeta.emailMasked}
            />
          ) : (
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label small fw-semibold">Full Name</label>
              <input
                type="text"
                className="form-control"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="Alex Johnson"
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label small fw-semibold">Email Address</label>
              <input
                type="email"
                className="form-control"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label small fw-semibold">Password</label>
              <div className="input-group">
                <input
                  type={showPwd ? 'text' : 'password'}
                  className="form-control"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Min 6 characters"
                  minLength={6}
                  required
                />
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setShowPwd(!showPwd)}
                  aria-label="Toggle password visibility"
                >
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label small fw-semibold">Confirm Password</label>
              <input
                type={showPwd ? 'text' : 'password'}
                className="form-control"
                value={form.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                placeholder="Repeat password"
                required
              />
            </div>

            <div className="form-check mb-3 small">
              <input
                className="form-check-input"
                type="checkbox"
                id="termsConsent"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
              />
              <label className="form-check-label text-muted" htmlFor="termsConsent">
                I understand 90DC provides educational fitness & nutrition habit tracking, not medical diagnosis or treatment.
              </label>
            </div>

            <button
              type="submit"
              className="btn btn-primary w-100 py-2 fw-semibold rounded-pill"
              disabled={loading}
              style={{ background: 'linear-gradient(135deg, #2563eb, #7c3aed)', border: 'none' }}
            >
              {loading ? 'Creating account...' : <>Create Free Account <ArrowRight size={16} className="ms-1" /></>}
            </button>
          </form>
          )}

          <p className="text-center small mt-4 mb-0 text-muted">
            Already have an account? <Link to="/login" className="fw-semibold text-decoration-none">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
