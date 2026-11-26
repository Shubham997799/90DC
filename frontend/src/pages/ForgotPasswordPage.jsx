import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { KeyRound, ArrowLeft } from 'lucide-react';
import { authService } from '../services/domainServices';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await authService.forgotPassword({ email });
      setResetToken(res.data?.resetToken || '');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not process request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center p-3" style={{ background: 'var(--bg-app)' }}>
      <div className="saas-card p-4 p-md-5 w-100" style={{ maxWidth: 440 }}>
        <div className="text-center mb-4">
          <div className="d-inline-flex align-items-center justify-content-center mb-3" style={{ width: 52, height: 52, borderRadius: 16, background: 'var(--primary-soft)', color: 'var(--primary)' }}>
            <KeyRound size={26} />
          </div>
          <h4 className="fw-bold mb-1">Forgot Password</h4>
          <p className="small mb-0" style={{ color: 'var(--text-muted)' }}>
            Enter your email to generate a password reset code
          </p>
        </div>

        {error && <div className="alert alert-danger py-2 small">{error}</div>}
        {resetToken && (
          <div className="alert alert-success small">
            Reset code generated: <strong className="user-select-all">{resetToken}</strong>
            <div className="mt-2">
              <Link to={`/reset-password?token=${resetToken}`} className="btn btn-sm btn-primary w-100">
                Proceed to Reset Password
              </Link>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
          <div>
            <label className="form-label small fw-semibold">Email Address</label>
            <input type="email" className="form-control" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <button type="submit" className="btn btn-primary w-100" disabled={loading}>
            {loading ? 'Sending...' : 'Generate Reset Code'}
          </button>
        </form>

        <div className="text-center mt-4">
          <Link to="/login" className="small text-decoration-none d-inline-flex align-items-center gap-1" style={{ color: 'var(--text-muted)' }}>
            <ArrowLeft size={14} /> Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
