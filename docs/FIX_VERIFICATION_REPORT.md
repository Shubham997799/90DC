# 90DC — Fix Verification Report (Email Delivery, Countdown, 3D Logo)

## 1. Bug 1 — Verification Countdown
- **Root Cause**: No server-side cooldown status endpoint or structured `remainingSeconds` / `retryAfterSeconds` response; frontend lacked live ticking timer, cross-tab persistence, and non-error cooldown styling.
- **Files Changed**: `AuthDtos.java`, `AuthService.java`, `AuthController.java`, `ApiException.java`, `GlobalExceptionHandler.java`, `domainServices.js`, `VerificationStatusCard.jsx`, `RegisterPage.jsx`, `LoginPage.jsx`.
- **Verification**: `BackendIntegrationTests` verified `GET /api/auth/verification-status` returns `canResend: false`, `remainingSeconds`, `emailMasked`, and `POST /api/auth/resend-verification` enforces `429` with structured `remainingSeconds` and `retryAfterSeconds`.

## 2. Bug 2 — Verification Email Delivery & Tracking
- **Root Cause**: `MAIL_PROVIDER` defaults to `dev` with empty `MAIL_API_KEY`; `RegisterPage` previously claimed an email was sent regardless of provider status; no webhook endpoint or admin email diagnostics existed.
- **Database Migration**: `V7__email_webhooks_and_tracking.sql` (`email_delivery_logs` tracking columns + `email_webhook_events` deduplication table).
- **Files Changed**: `TransactionalEmailService.java`, `ResendWebhookController.java`, `SecurityConfig.java`, `AdminService.java`, `AdminController.java`, `AdminPortalPage.jsx`, `application.yml`.
- **Verification**: `BackendIntegrationTests` verified `POST /api/webhooks/resend` updates delivery status (`DELIVERED`) and deduplicates repeated `svix-id` events (`duplicate: true`). Production live delivery requires setting `MAIL_PROVIDER=resend` (or `brevo`), `MAIL_API_KEY`, verified `MAIL_FROM`, `PUBLIC_APP_URL`, and `RESEND_WEBHOOK_SECRET` in the deployment environment.

## 3. Bug 3 — 3D Logo Visibility & WebGL Resilience
- **Root Cause**: `Hero3DScene.jsx` rendered an orbital chrono inside a small `170x170` corner container with `"90-Day Orbital Chrono"` overlay text and had no WebGL2 support check or React Error Boundary.
- **Files Changed**: `ThreeResilience.jsx`, `Hero3DScene.jsx`, `Wellness3DScenes.jsx`, `LandingPage.jsx`.
- **Verification**: `npm run build` (`vite build`) compiled cleanly in `5.79s` with `Hero3DScene` prominently mounted in the hero layout and static SVG fallback (`Static90DCLogoFallback`) wired for non-WebGL2 environments or render errors.

## 4. Automated Test Runs
- `mvn test`: `Tests run: 6, Failures: 0, Errors: 0, Skipped: 0` (`BUILD SUCCESS`, Flyway `v7`).
- `npm run build`: Succeeded in `5.79s`.
