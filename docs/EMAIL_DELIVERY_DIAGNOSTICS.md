# 90DC — Email Delivery Diagnostics

## 1. Root Cause of Non-Delivery
1. `MAIL_PROVIDER` defaulted to `dev` with an empty `MAIL_API_KEY` in `application.yml`. Unless `MAIL_PROVIDER=resend` (or `brevo`), `MAIL_API_KEY`, verified `MAIL_FROM`, and `PUBLIC_APP_URL` are configured in the backend environment, `TransactionalEmailService` captures links locally (`DEV_CAPTURED`) and does not submit to an external mail provider.
2. Previously, `RegisterPage.jsx` unconditionally displayed *"We sent a single-use verification link"* even when the provider was in `dev` mode or failed with an HTTP error.
3. There was no Resend webhook handler or admin email delivery diagnostics view.

## 2. Fixes Implemented
- **`V7__email_webhooks_and_tracking.sql`**: Added `event_id`, `recipient_masked`, `retry_count`, `updated_at` to `email_delivery_logs`, plus `email_webhook_events` (`svix_id` unique) for idempotent webhook processing.
- **`TransactionalEmailService.java`**: Returns `EmailDispatchResult` (`eventId`, `provider`, `status`: `ACCEPTED`, `DEV_CAPTURED`, `FAILED`, `providerMessageId`, `recipientMasked`, `errorMessage`). Uses branded responsive HTML email layout with `PUBLIC_APP_URL` and never logs raw tokens or API keys.
- **`ResendWebhookController.java`**: `POST /api/webhooks/resend` verifies Svix HMAC-SHA256 signatures (`RESEND_WEBHOOK_SECRET`), deduplicates by `svix-id`, and updates `email_delivery_logs.status` (`SENT`, `DELIVERED`, `DELAYED`, `BOUNCED`, `SUPPRESSED`).
- **`AdminController` / `AdminService`**: `GET /api/admin/email-diagnostics` exposes status counts and masked recipient logs in `AdminPortalPage.jsx` (`System Health`).

## 3. Production Environment Variables Required for Live Delivery
- `MAIL_PROVIDER=resend` (or `brevo`)
- `MAIL_API_KEY=<your_provider_api_key>`
- `MAIL_FROM="90DC <no-reply@your-verified-domain.com>"` (sender domain must have verified SPF/DKIM in Resend/Brevo)
- `PUBLIC_APP_URL=https://nine0dc-fronend.onrender.com`
- `RESEND_WEBHOOK_SECRET=whsec_...` (if using Resend webhooks at `/api/webhooks/resend`)
