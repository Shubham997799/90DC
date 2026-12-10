# 90DC — Transactional Email & Invitation Architecture

## 1. Provider Abstraction (`TransactionalEmailService.java`)
- Supports `MAIL_PROVIDER`:
  - `resend` -> `POST https://api.resend.com/emails` with `Authorization: Bearer ${MAIL_API_KEY}`
  - `brevo` -> `POST https://api.brevo.com/v3/smtp/email` with `api-key: ${MAIL_API_KEY}`
  - `dev` (default when `MAIL_API_KEY` is unset) -> logs link safely & records `DEV_CAPTURED` in `email_delivery_logs`.
- Compatible with Java 8 & Spring Boot 2.7.18 (`RestTemplate` + `SHA-256` token hashing + `SecureRandom` 32-byte tokens).

## 2. Configuration Keys (`application.yml`)
- `MAIL_PROVIDER`, `MAIL_API_KEY`, `MAIL_FROM`, `PUBLIC_APP_URL`
- `EMAIL_VERIFICATION_TTL_MINUTES` (default `30`)
- `EMAIL_RESEND_COOLDOWN_SECONDS` (default `60`)
- `FRIEND_INVITE_TTL_HOURS` (default `72`)

## 3. Database Schema (`V6__email_verification_and_invitations.sql`)
- `users.email_verified` & `users.email_verified_at`
- `email_verification_tokens` (SHA-256 `token_hash`, `expires_at`, `consumed_at`)
- `group_invitations` (SHA-256 `token_hash`, `status`, `expires_at`, `accepted_at`, `last_sent_at`)
- `email_delivery_logs` (`recipient_email`, `email_type`, `provider`, `status`, `provider_message_id`, `error_message`)
- `EmailCleanupScheduler.java` cleans expired tokens and old logs daily at 03:00.
