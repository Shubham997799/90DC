import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Flame, Eye, EyeOff, ArrowRight, Sparkles } from 'lucide-react';
import { authService } from '../services/domainServices';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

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
  const { loginSuccess } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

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
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Google authentication failed. Please try again.');
    } finally {
      setGoogleLoading(false);
    }
  }, [loginSuccess, addToast, navigate]);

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
      setError('Google Sign-In is not configured. Set VITE_GOOGLE_CLIENT_ID in frontend/.env and GOOGLE_CLIENT_ID on the backend.');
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
    setLoading(true);
    try {
      const data = await authService.login({ email, password });
      loginSuccess(data);
      addToast(`Welcome back, ${data.user.fullName}!`);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password');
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
    <div className="min-vh-100 d-flex align-items-center justify-content-center p-3" style={{ background: 'var(--bg-app)' }}>
      <div className="saas-card p-4 p-md-5 w-100" style={{ maxWidth: 440 }}>
        <div className="text-center mb-4">
          <div
            className="d-inline-flex align-items-center justify-content-center mb-3"
            style={{
              width: 52,
              height: 52,
              borderRadius: 16,
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              color: '#fff',
            }}
          >
            <Flame size={28} />
          </div>
          <h3 className="fw-bold mb-1">Welcome to 90 DAYS</h3>
          <p className="small mb-0" style={{ color: 'var(--text-muted)' }}>
            Sign in to continue your personal transformation
          </p>
        </div>

        {error && <div className="alert alert-danger py-2 small">{error}</div>}

        <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
          <div>
            <label className="form-label small fw-semibold">Email Address</label>
            <input
              type="email"
              className="form-control"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isBusy}
              required
            />
          </div>

          <div>
            <div className="d-flex justify-content-between align-items-center mb-1">
              <label className="form-label small fw-semibold mb-0">Password</label>
              <Link to="/forgot-password" className="small text-decoration-none" style={{ color: 'var(--primary)' }}>
                Forgot password?
              </Link>
            </div>
            <div className="position-relative">
              <input
                type={showPwd ? 'text' : 'password'}
                className="form-control pe-5"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isBusy}
                required
              />
              <button
                type="button"
                onClick={() => setShowPwd(!showPwd)}
                className="btn btn-link position-absolute top-50 end-0 translate-middle-y text-muted"
                style={{ minHeight: 'auto' }}
                tabIndex={-1}
              >
                {showPwd ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button type="submit" className="btn btn-primary w-100 mt-1" disabled={isBusy}>
            {loading ? 'Signing in...' : <>Sign In <ArrowRight size={18} /></>}
          </button>

          <div className="d-flex align-items-center gap-2 my-1">
            <hr className="flex-grow-1 m-0" style={{ borderColor: 'var(--border-color)' }} />
            <span className="small text-uppercase fw-semibold" style={{ color: 'var(--text-muted)', fontSize: '0.72rem' }}>or</span>
            <hr className="flex-grow-1 m-0" style={{ borderColor: 'var(--border-color)' }} />
          </div>

          <button
            type="button"
            onClick={handleGoogleClick}
            disabled={isBusy}
            className="btn w-100"
            style={{
              backgroundColor: '#ffffff',
              color: '#1f2937',
              border: '1px solid #dadce0',
              fontWeight: 600,
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
            }}
          >
            <GoogleLogo />
            <span>{googleLoading ? 'Connecting to Google...' : 'Continue with Google'}</span>
          </button>

          <button type="button" onClick={fillDemo} disabled={isBusy} className="btn btn-outline-secondary w-100">
            <Sparkles size={16} /> Fill Demo Credentials (Day 24 Journey)
          </button>
        </form>

        <div className="text-center mt-4 small" style={{ color: 'var(--text-muted)' }}>
          Don't have an account?{' '}
          <Link to="/register" className="fw-semibold text-decoration-none" style={{ color: 'var(--primary)' }}>
            Create one
          </Link>
        </div>
      </div>
    </div>
  );
}
