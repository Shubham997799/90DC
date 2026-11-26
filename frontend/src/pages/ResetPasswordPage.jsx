import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { authService } from '../services/domainServices';
import { useToast } from '../context/ToastContext';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const [form, setForm] = useState({
    token: searchParams.get('token') || '',
    newPassword: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { addToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await authService.resetPassword(form);
      addToast('Password reset successfully! Please sign in.');
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Reset failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center p-3" style={{ background: 'var(--bg-app)' }}>
      <div className="saas-card p-4 p-md-5 w-100" style={{ maxWidth: 440 }}>
        <div className="text-center mb-4">
          <div className="d-inline-flex align-items-center justify-content-center mb-3" style={{ width: 52, height: 52, borderRadius: 16, background: 'var(--success-soft)', color: 'var(--success)' }}>
            <ShieldCheck size={26} />
          </div>
          <h4 className="fw-bold mb-1">Reset Password</h4>
          <p className="small mb-0" style={{ color: 'var(--text-muted)' }}>Enter your reset code and new password</p>
        </div>

        {error && <div className="alert alert-danger py-2 small">{error}</div>}

        <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
          <div>
            <label className="form-label small fw-semibold">Reset Code</label>
            <input type="text" className="form-control" value={form.token} onChange={(e) => setForm({ ...form, token: e.target.value })} required />
          </div>
          <div>
            <label className="form-label small fw-semibold">New Password</label>
            <input type="password" className="form-control" value={form.newPassword} onChange={(e) => setForm({ ...form, newPassword: e.target.value })} required minLength={6} />
          </div>
          <div>
            <label className="form-label small fw-semibold">Confirm New Password</label>
            <input type="password" className="form-control" value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} required />
          </div>
          <button type="submit" className="btn btn-primary w-100" disabled={loading}>
            {loading ? 'Updating...' : 'Reset Password'}
          </button>
        </form>

        <div className="text-center mt-4">
          <Link to="/login" className="small text-decoration-none" style={{ color: 'var(--text-muted)' }}>Back to Sign In</Link>
        </div>
      </div>
    </div>
  );
}
