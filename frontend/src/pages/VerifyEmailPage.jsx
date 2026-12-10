import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, XCircle, Flame, ArrowRight } from 'lucide-react';
import { authService } from '../services/domainServices';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [status, setStatus] = useState(token ? 'verifying' : 'error');
  const [message, setMessage] = useState(token ? 'Verifying your email address...' : 'Missing verification token.');
  const { loginSuccess } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (!token) return;
    authService.verifyEmail(token)
      .then((data) => {
        loginSuccess(data);
        setStatus('success');
        setMessage('Your email has been verified! Redirecting to your onboarding...');
        addToast('Email verified successfully!');
        setTimeout(() => navigate('/app/onboarding', { replace: true }), 1200);
      })
      .catch((err) => {
        setStatus('error');
        setMessage(err.response?.data?.message || 'Verification failed or link has expired.');
      });
  }, [token, loginSuccess, addToast, navigate]);

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center p-3" style={{ background: '#f8fafc' }}>
      <div className="saas-card p-4 p-md-5 bg-white text-center" style={{ maxWidth: 460 }}>
        <div className="d-inline-flex align-items-center justify-content-center rounded-3 mb-3 text-white" style={{ width: 48, height: 48, background: 'linear-gradient(135deg, #2563eb, #7c3aed)' }}>
          <Flame size={24} />
        </div>
        <h4 className="fw-bold mb-2">Email Verification</h4>
        {status === 'verifying' && <div className="spinner-border text-primary my-3" role="status" />}
        {status === 'success' && <CheckCircle2 size={44} className="text-success my-2" />}
        {status === 'error' && <XCircle size={44} className="text-danger my-2" />}
        <p className="small text-muted mb-4">{message}</p>
        <div className="d-flex justify-content-center gap-2">
          <Link to="/login" className="btn btn-primary rounded-pill px-4">
            Go to Sign In <ArrowRight size={15} className="ms-1" />
          </Link>
          <Link to="/" className="btn btn-outline-secondary rounded-pill px-3">Home</Link>
        </div>
      </div>
    </div>
  );
}
