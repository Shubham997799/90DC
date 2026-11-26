import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Flame, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { authService } from '../services/domainServices';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function RegisterPage() {
  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirmPassword: '' });
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { loginSuccess } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      const data = await authService.register(form);
      loginSuccess(data);
      addToast('Account created! Let’s start Day 1.');
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center p-3" style={{ background: 'var(--bg-app)' }}>
      <div className="saas-card p-4 p-md-5 w-100" style={{ maxWidth: 460 }}>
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
          <h3 className="fw-bold mb-1">Start Your 90 Days</h3>
          <p className="small mb-0" style={{ color: 'var(--text-muted)' }}>
            Create your free account and challenge your limits
          </p>
        </div>

        {error && <div className="alert alert-danger py-2 small">{error}</div>}

        <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
          <div>
            <label className="form-label small fw-semibold">Full Name</label>
            <input
              type="text"
              className="form-control"
              placeholder="Alex Rivera"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="form-label small fw-semibold">Email Address</label>
            <input
              type="email"
              className="form-control"
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="form-label small fw-semibold">Password</label>
            <div className="position-relative">
              <input
                type={showPwd ? 'text' : 'password'}
                className="form-control pe-5"
                placeholder="At least 6 characters"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
                minLength={6}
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

          <div>
            <label className="form-label small fw-semibold">Confirm Password</label>
            <input
              type={showPwd ? 'text' : 'password'}
              className="form-control"
              placeholder="Repeat password"
              value={form.confirmPassword}
              onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary w-100 mt-1" disabled={loading}>
            {loading ? 'Creating account...' : <>Create Account <ArrowRight size={18} /></>}
          </button>
        </form>

        <div className="text-center mt-4 small" style={{ color: 'var(--text-muted)' }}>
          Already have an account?{' '}
          <Link to="/login" className="fw-semibold text-decoration-none" style={{ color: 'var(--primary)' }}>
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
