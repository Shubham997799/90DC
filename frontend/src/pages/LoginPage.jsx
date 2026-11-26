import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Flame, Eye, EyeOff, ArrowRight, Sparkles } from 'lucide-react';
import { authService } from '../services/domainServices';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { loginSuccess } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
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

          <button type="submit" className="btn btn-primary w-100 mt-1" disabled={loading}>
            {loading ? 'Signing in...' : <>Sign In <ArrowRight size={18} /></>}
          </button>

          <button type="button" onClick={fillDemo} className="btn btn-outline-secondary w-100">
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
