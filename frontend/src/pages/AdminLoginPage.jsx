import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { authService } from '../services/domainServices';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function AdminLoginPage() {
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
    if (loading) return;
    setError('');
    setLoading(true);
    try {
      const data = await authService.adminLogin({ email, password });
      loginSuccess(data);
      addToast(`Signed in to 90DC Admin (${data.user.role})`);
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Administrator authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center p-3" style={{ background: '#f1f5f9' }}>
      <div className="bg-white border rounded-4 shadow-sm p-4 p-md-5 w-100" style={{ maxWidth: 440 }}>
        <div className="text-center mb-4">
          <div
            className="d-inline-flex align-items-center justify-content-center mb-3"
            style={{ width: 54, height: 54, borderRadius: 16, background: '#172554', color: '#ffffff' }}
          >
            <ShieldCheck size={28} />
          </div>
          <h3 className="fw-bold mb-1" style={{ color: '#0f172a' }}>90DC Admin Console</h3>
          <p className="small text-muted mb-0">
            Restricted access for Super Admin, Admin, Support & Analyst roles
          </p>
        </div>

        {error && <div className="alert alert-danger py-2 small">{error}</div>}

        <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
          <div>
            <label className="form-label small fw-semibold">Admin Email</label>
            <input
              type="email"
              className="form-control"
              placeholder="admin@90days.app"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              required
            />
          </div>

          <div>
            <label className="form-label small fw-semibold">Password</label>
            <div className="position-relative">
              <input
                type={showPwd ? 'text' : 'password'}
                className="form-control pe-5"
                placeholder="Enter admin password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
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

          <button type="submit" className="btn w-100 text-white fw-semibold" style={{ background: '#172554' }} disabled={loading}>
            {loading ? 'Verifying...' : <>Access Admin Portal <ArrowRight size={18} /></>}
          </button>
        </form>

        <div className="text-center mt-4 small text-muted">
          Customer account?{' '}
          <Link to="/login" className="fw-semibold text-decoration-none">Go to Customer Sign In</Link>
          {' • '}
          <Link to="/" className="text-decoration-none text-muted">Home</Link>
        </div>
      </div>
    </div>
  );
}
