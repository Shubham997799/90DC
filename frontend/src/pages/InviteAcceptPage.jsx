import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Users, CheckCircle2, XCircle, ArrowRight } from 'lucide-react';
import { socialService } from '../services/domainServices';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function InviteAcceptPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const { isAuthenticated, isAdmin } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [preview, setPreview] = useState(null);
  const [error, setError] = useState('');
  const [joining, setJoining] = useState(false);

  useEffect(() => {
    if (!token) {
      setError('Missing invitation token.');
      return;
    }
    socialService.previewInvitation(token)
      .then(setPreview)
      .catch((err) => setError(err.response?.data?.message || 'Invitation link is invalid or expired.'));
  }, [token]);

  const handleAccept = async () => {
    setJoining(true);
    setError('');
    try {
      const res = await socialService.acceptInvitation(token);
      addToast(`Joined ${res.groupName}!`);
      navigate(res.groupId ? `/app/social?groupId=${res.groupId}` : '/app/social', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Could not accept invitation.');
    } finally {
      setJoining(false);
    }
  };

  const redirectParam = encodeURIComponent(`/invite?token=${token}`);

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center p-3" style={{ background: '#f8fafc' }}>
      <div className="saas-card p-4 p-md-5 bg-white text-center" style={{ maxWidth: 480 }}>
        <div className="d-inline-flex align-items-center justify-content-center rounded-3 mb-3 text-white" style={{ width: 52, height: 52, background: 'linear-gradient(135deg, #2563eb, #7c3aed)' }}>
          <Users size={26} />
        </div>
        <h4 className="fw-bold mb-2">Group Challenge Invitation</h4>

        {error && (
          <div className="alert alert-danger py-2 small d-flex align-items-center justify-content-center gap-2">
            <XCircle size={16} /> <span>{error}</span>
          </div>
        )}

        {preview && !error && (
          <div className="bg-light rounded-4 p-3 border mb-4 text-start">
            <div className="small text-muted">Invited by</div>
            <div className="fw-bold mb-2">{preview.inviterName}</div>
            <div className="small text-muted">Challenge Group</div>
            <div className="fw-bold text-primary mb-2">{preview.groupName}</div>
            <span className={`badge rounded-pill ${preview.status === 'PENDING' ? 'text-bg-success' : 'text-bg-secondary'}`}>
              Status: {preview.status}
            </span>
          </div>
        )}

        {preview && preview.status === 'PENDING' && !error && (
          isAuthenticated && !isAdmin ? (
            <button type="button" className="btn btn-primary w-100 rounded-pill fw-semibold" onClick={handleAccept} disabled={joining}>
              <CheckCircle2 size={16} className="me-1" /> {joining ? 'Joining...' : 'Accept & Join Group'}
            </button>
          ) : (
            <div className="d-flex flex-column gap-2">
              <Link to={`/login?redirect=${redirectParam}`} className="btn btn-primary rounded-pill fw-semibold">
                Sign In to Accept Invitation <ArrowRight size={15} className="ms-1" />
              </Link>
              <Link to={`/register?redirect=${redirectParam}`} className="btn btn-outline-primary rounded-pill fw-semibold">
                Create Free Account to Join
              </Link>
            </div>
          )
        )}

        <div className="mt-4">
          <Link to="/" className="small text-muted text-decoration-none">Return to 90DC Home</Link>
        </div>
      </div>
    </div>
  );
}
