import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { MailCheck, RefreshCw, AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import { authService } from '../../services/domainServices';

function formatCountdown(secs) {
  const s = Math.max(0, Number(secs) || 0);
  const mins = String(Math.floor(s / 60)).padStart(2, '0');
  const rem = String(s % 60).padStart(2, '0');
  return `${mins}:${rem}`;
}

function getStorageKey(email) {
  return `nd_verify_cooldown_${(email || '').trim().toLowerCase()}`;
}

const STATUS_COPY = {
  SENDING: { tone: 'info', text: 'Submitting verification email...' },
  ACCEPTED: { tone: 'success', text: 'Your verification email has been submitted. Check your inbox and other mail folders.' },
  QUEUED: { tone: 'success', text: 'Your verification email has been queued for delivery. Check your inbox and spam folder.' },
  SENT: { tone: 'success', text: 'Verification email sent to your mail server. Check your inbox and spam folder.' },
  DELIVERED: { tone: 'success', text: 'Email delivered to your inbox.' },
  DELAYED: { tone: 'warning', text: 'Delivery is temporarily delayed by the recipient mail server.' },
  BOUNCED: { tone: 'danger', text: 'The verification email bounced. Check that your email address is valid.' },
  SUPPRESSED: { tone: 'danger', text: 'Email delivery was suppressed. Please contact support or try another address.' },
  FAILED: { tone: 'danger', text: "We couldn't send your verification email. Please try again." },
  DEV_CAPTURED: { tone: 'warning', text: 'Local dev mode active (MAIL_PROVIDER=dev): external email delivery is disabled.' },
};

export default function VerificationStatusCard({
  email,
  initialRemainingSeconds = 0,
  initialDeliveryStatus = '',
  initialMaskedEmail = '',
  showSignInLink = true,
}) {
  const [remainingSeconds, setRemainingSeconds] = useState(Math.max(0, Number(initialRemainingSeconds) || 0));
  const [deliveryStatus, setDeliveryStatus] = useState(initialDeliveryStatus || 'ACCEPTED');
  const [maskedEmail, setMaskedEmail] = useState(initialMaskedEmail || email);
  const [providerMessageId, setProviderMessageId] = useState('');
  const [sending, setSending] = useState(false);

  const persistDeadline = useCallback((secs) => {
    const key = getStorageKey(email);
    if (!email) return;
    if (secs > 0) {
      localStorage.setItem(key, String(Date.now() + secs * 1000));
    } else {
      localStorage.removeItem(key);
    }
  }, [email]);

  const syncFromStorage = useCallback(() => {
    if (!email) return;
    const raw = localStorage.getItem(getStorageKey(email));
    if (!raw) return;
    const diff = Math.ceil((Number(raw) - Date.now()) / 1000);
    if (diff > 0) {
      setRemainingSeconds(diff);
    } else {
      localStorage.removeItem(getStorageKey(email));
      setRemainingSeconds(0);
    }
  }, [email]);

  useEffect(() => {
    if (initialRemainingSeconds > 0) {
      persistDeadline(initialRemainingSeconds);
      setRemainingSeconds(initialRemainingSeconds);
    } else {
      syncFromStorage();
    }
    if (!email) return;

    authService.getVerificationStatus(email)
      .then((st) => {
        if (st?.emailMasked) setMaskedEmail(st.emailMasked);
        if (st?.deliveryStatus) setDeliveryStatus(st.deliveryStatus);
        if (st?.providerMessageId) setProviderMessageId(st.providerMessageId);
        const srvRem = Number(st?.remainingSeconds ?? st?.retryAfterSeconds ?? 0);
        setRemainingSeconds(srvRem);
        persistDeadline(srvRem);
      })
      .catch(() => {});
  }, [email, initialRemainingSeconds, persistDeadline, syncFromStorage]);

  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === getStorageKey(email)) {
        syncFromStorage();
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [email, syncFromStorage]);

  useEffect(() => {
    if (remainingSeconds <= 0) return;
    const timer = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          persistDeadline(0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [remainingSeconds, persistDeadline]);

  const handleResend = async () => {
    if (sending || remainingSeconds > 0 || !email) return;
    setSending(true);
    setDeliveryStatus('SENDING');
    try {
      const resp = await authService.resendVerification(email);
      const data = resp?.data || {};
      const nextSecs = Number(data.remainingSeconds ?? data.retryAfterSeconds ?? 0);
      setDeliveryStatus(data.deliveryStatus || 'ACCEPTED');
      if (data.emailMasked) setMaskedEmail(data.emailMasked);
      if (data.providerMessageId) setProviderMessageId(data.providerMessageId);
      setRemainingSeconds(nextSecs);
      persistDeadline(nextSecs);
    } catch (err) {
      const errData = err.response?.data?.data;
      if (err.response?.status === 429 && errData) {
        const srvRem = Number(errData.remainingSeconds ?? errData.retryAfterSeconds ?? 0);
        setRemainingSeconds(srvRem);
        persistDeadline(srvRem);
        setDeliveryStatus('ACCEPTED');
      } else {
        setDeliveryStatus('FAILED');
      }
    } finally {
      setSending(false);
    }
  };

  const info = STATUS_COPY[deliveryStatus] || STATUS_COPY.ACCEPTED;

  return (
    <div className="text-center py-2">
      <div className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3 bg-primary-subtle text-primary" style={{ width: 56, height: 56 }}>
        <MailCheck size={28} />
      </div>
      <h5 className="fw-bold mb-1">Verify your email address</h5>
      <p className="small text-muted mb-3">
        Account email: <strong>{maskedEmail}</strong>
      </p>

      <div className={`alert alert-${info.tone} py-2 px-3 small text-start d-flex align-items-start gap-2 mb-3`}>
        {info.tone === 'danger' ? <AlertCircle size={16} className="flex-shrink-0 mt-1" /> : <CheckCircle2 size={16} className="flex-shrink-0 mt-1" />}
        <div>
          <div>{info.text}</div>
          {providerMessageId && (
            <div className="text-muted mt-1" style={{ fontSize: 11 }}>Tracking ID: {providerMessageId}</div>
          )}
        </div>
      </div>

      {remainingSeconds > 0 && (
        <div className="d-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill bg-light border small text-secondary mb-3">
          <Clock size={14} className="text-primary" />
          <span>Resend email in <strong>{formatCountdown(remainingSeconds)}</strong></span>
        </div>
      )}

      <div className="d-flex flex-column gap-2">
        <button
          type="button"
          className="btn btn-outline-primary rounded-pill d-flex align-items-center justify-content-center gap-2"
          disabled={sending || remainingSeconds > 0}
          onClick={handleResend}
        >
          {sending ? (
            <>
              <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" />
              <span>Sending...</span>
            </>
          ) : remainingSeconds > 0 ? (
            <span>Resend available in {formatCountdown(remainingSeconds)}</span>
          ) : (
            <>
              <RefreshCw size={15} />
              <span>Resend Verification Email</span>
            </>
          )}
        </button>

        {showSignInLink && (
          <Link to="/login" className="btn btn-primary rounded-pill">
            Go to Sign In
          </Link>
        )}
      </div>
    </div>
  );
}
