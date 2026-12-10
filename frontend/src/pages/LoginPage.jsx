import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Flame, Eye, EyeOff, ArrowRight, Sparkles, CheckCircle2, ArrowLeft } from 'lucide-react';
import { authService } from '../services/domainServices';
import { useAuth, isAdminRole } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import VerificationStatusCard from '../components/auth/VerificationStatusCard';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '374292779795-ad17q3u5djaqvumu17htr9ohc04j8j04.apps.googleusercontent.com';

function GoogleLogo() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
      <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
    </svg>
  );
}

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [gsiReady, setGsiReady] = useState(false);
  const [error, setError] = useState('');
  const [needsVerification, setNeedsVerification] = useState(false);
  const { loginSuccess } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const rawRedirect = searchParams.get('redirect') || '';
  const safeRedirect = rawRedirect.startsWith('/') && !rawRedirect.startsWith('//') && !rawRedirect.startsWith('/admin')
    ? rawRedirect
    : '/app/dashboard';

  const handleGoogleCredential = useCallback(async (response) => {
    if (!response?.credential) {
      setError('Google sign-in did not return a valid credential.');
      setGoogleLoading(false);
      return;
    }
    setError('');
    setGoogleLoading(true);
    try {
      const data = await authService.googleLogin(response.credential);
      loginSuccess(data);
      addToast(`Welcome, ${data.user.fullName}!`);
      navigate(safeRedirect, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Google authentication failed. Please try again.');
    } finally {
      setGoogleLoading(false);
    }
  }, [loginSuccess, addToast, navigate, safeRedirect]);

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return;
    if (window.google?.accounts?.id) {
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: handleGoogleCredential,
      });
      setGsiReady(true);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => {
      if (window.google?.accounts?.id) {
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: handleGoogleCredential,
        });
        setGsiReady(true);
      }
    };
    script.onerror = () => setError('Failed to load Google Sign-In script.');
    document.body.appendChild(script);
  }, [handleGoogleCredential]);

  const handleGoogleClick = () => {
    setError('');
    if (!GOOGLE_CLIENT_ID) {
      setError('Google Sign-In is not configured.');
      return;
    }
    if (!gsiReady || !window.google?.accounts?.id) {
      setError('Google Sign-In is still initializing. Please try again in a moment.');
      return;
    }
    setGoogleLoading(true);
    window.google.accounts.id.prompt((notification) => {
      if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
        setGoogleLoading(false);
        setError('Google popup was dismissed or blocked by browser settings. Please allow popups or try again.');
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading || googleLoading) return;
    setError('');
    setNeedsVerification(false);
    setLoading(true);
    try {
      const data = await authService.login({ email, password });
      loginSuccess(data);
      addToast(`Welcome back, ${data.user.fullName}!`);
      if (isAdminRole(data.user?.role)) {
        navigate('/admin/dashboard', { replace: true });
      } else {
        navigate(safeRedirect, { replace: true });
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Invalid email or password';
      if (msg.includes('EMAIL_NOT_VERIFIED')) {
        setNeedsVerification(true);
        setError('');
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = () => {
    setEmail('demo@90days.app');
    setPassword('Demo@123');
  };

  const isBusy = loading || googleLoading;

  return (
    <div className="min-vh-100 row g-0" style={{ background: '#f8fafc' }}>
      {/* Left Lifestyle Visual Column */}
      <div className="col-lg-6 d-none d-lg-flex position-relative overflow-hidden bg-dark text-white p-5 flex-column justify-content-between">
        <img
          src="/images/hero-fitness.jpg"
          alt="90DC Fitness Transformation"
          className="position-absolute top-0 start-0 w-100 h-100 object-fit-cover"
          style={{ opacity: 0.45 }}
        />
        <div
          className="position-absolute top-0 start-0 w-100 h-100"
          style={{ background: 'linear-gradient(160deg, rgba(15,23,42,0.8) 0%, rgba(79,70,229,0.55) 100%)' }}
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
          <span className="badge rounded-pill bg-white text-primary fw-semibold mb-3 px-3 py-2">
            90 DAYS • ONE MISSION
          </span>
          <h1 className="display-6 fw-extrabold mb-3">Show up for yourself today.</h1>
          <p className="text-white-50 mb-4">
            Track daily workouts, balanced meals, hydration, and deep focus habits across a clear 90-day timeline.
          </p>
          <div className="d-flex flex-column gap-2 small">
            <div className="d-flex align-items-center gap-2">
              <CheckCircle2 size={16} className="text-info" /> Fitness, Nutrition & Mindfulness challenges
            </div>
            <div className="d-flex align-items-center gap-2">
              <CheckCircle2 size={16} className="text-info" /> Protected rest days & real streak tracking
            </div>
            <div className="d-flex align-items-center gap-2">
              <CheckCircle2 size={16} className="text-info" /> 100% Free Plan — no hidden paywalls
            </div>
          </div>
        </div>
      </div>

      {/* Right Sign-In Form Column */}
      <div className="col-lg-6 d-flex align-items-center justify-content-center p-4 p-md-5">
        <div className="saas-card p-4 p-md-5 w-100 bg-white" style={{ maxWidth: 450 }}>
          <div className="d-flex d-lg-none justify-content-between align-items-center mb-3">
            <Link to="/" className="text-decoration-none fw-bold d-flex align-items-center gap-2 text-dark">
              <Flame size={20} className="text-primary" /> 90DC
            </Link>
            <Link to="/" className="small text-decoration-none">Home</Link>
          </div>

          <div className="mb-4">
            <h3 className="fw-bold mb-1">Welcome Back</h3>
            <p className="small text-muted mb-0">Sign in to continue your 90-day journey</p>
          </div>

          {error && (
            <div className="alert alert-danger py-2 small">{error}</div>
          )}

          {needsVerification && (
            <div className="border rounded-4 p-3 mb-3 bg-light">
              <VerificationStatusCard email={email} showSignInLink={false} />
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label small fw-semibold">Email Address</label>
              <input
                type="email"
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                disabled={isBusy}
                required
              />
            </div>

            <div className="mb-3">
              <div className="d-flex justify-content-between align-items-center">
                <label className="form-label small fw-semibold">Password</label>
                <Link to="/forgot-password" className="small text-decoration-none">Forgot password?</Link>
              </div>
              <div className="input-group">
                <input
                  type={showPwd ? 'text' : 'password'}
                  className="form-control"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  disabled={isBusy}
                  required
                />
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setShowPwd(!showPwd)}
                  disabled={isBusy}
                  aria-label="Toggle password visibility"
                >
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary w-100 py-2 mb-3 fw-semibold rounded-pill"
              disabled={isBusy}
              style={{ background: 'linear-gradient(135deg, #2563eb, #7c3aed)', border: 'none' }}
            >
              {loading ? 'Signing in...' : <>Sign In <ArrowRight size={16} className="ms-1" /></>}
            </button>
          </form>

          <div className="d-flex align-items-center my-3">
            <hr className="flex-grow-1" style={{ opacity: 0.15 }} />
            <span className="px-2 text-uppercase text-muted" style={{ fontSize: 11, fontWeight: 600 }}>or</span>
            <hr className="flex-grow-1" style={{ opacity: 0.15 }} />
          </div>

          <button
            type="button"
            className="btn btn-outline-secondary w-100 py-2 mb-2 d-flex align-items-center justify-content-center gap-2 fw-medium rounded-pill"
            onClick={handleGoogleClick}
            disabled={isBusy}
          >
            <GoogleLogo />
            <span>{googleLoading ? 'Connecting Google...' : 'Continue with Google'}</span>
          </button>

          <button
            type="button"
            className="btn btn-light w-100 py-2 mb-3 d-flex align-items-center justify-content-center gap-2 rounded-pill border small"
            onClick={fillDemo}
            disabled={isBusy}
          >
            <Sparkles size={15} className="text-primary" /> Fill Demo Account (demo@90days.app)
          </button>

          <p className="text-center small mb-0 text-muted">
            New to 90DC? <Link to="/register" className="fw-semibold text-decoration-none">Create Free Account</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
