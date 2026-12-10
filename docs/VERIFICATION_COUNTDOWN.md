# 90DC — Verification Countdown Design

## 1. Root Cause
- `AuthService.resendVerification` threw a plain `429` string without structured cooldown fields, and `RegisterPage.jsx` / `LoginPage.jsx` had no live ticking countdown timer, cross-tab persistence, or non-error cooldown UI.

## 2. Backend Source of Truth
- `GET /api/auth/verification-status?email=...` computes `remainingSeconds`, `retryAfterSeconds`, `canResend`, `cooldownSeconds` (`EMAIL_RESEND_COOLDOWN_SECONDS`), `emailMasked`, and latest `deliveryStatus` from `email_verification_tokens` + `email_delivery_logs`.
- `POST /api/auth/register` and `POST /api/auth/resend-verification` return structured cooldown fields, and active cooldowns reject early resends with `429` + `{ remainingSeconds, retryAfterSeconds, canResend }`.

## 3. Frontend Live Countdown (`VerificationStatusCard.jsx`)
- Displays masked recipient email, accurate delivery status alert (`ACCEPTED`, `DELIVERED`, `DELAYED`, `BOUNCED`, `SUPPRESSED`, `FAILED`, `DEV_CAPTURED`), and live `MM:SS` countdown (`Resend email in 00:14`) ticking every second.
- Disables Resend button while `remainingSeconds > 0`, persists deadline across refreshes and tabs via `localStorage` + `storage` listener, and reconciles against `GET /api/auth/verification-status` on mount.
