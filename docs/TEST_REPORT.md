# 90DC — Verification & Test Report

## 1. Backend Integration Tests (`mvn test`)
- **Command**: `mvn test -DargLine="-Dspring.datasource.password="` (MySQL `ninety_days_db`, Flyway V1–V6)
- **Result**: `Tests run: 6, Failures: 0, Errors: 0, Skipped: 0` — **BUILD SUCCESS**
- **Verified Test Cases**:
  1. `healthAndCategoriesArePublic`: `/api/health`, `/api/categories`, `/api/templates` return `200`.
  2. `standardUserCannotAccessAdminPortal`: Customer JWT on `/api/admin/overview` returns `403`.
  3. `superAdminCanAccessBusinessOverview`: `admin@90days.app` signs in via `/api/auth/admin/login` and reads `/api/admin/overview` & `/api/admin/badges`.
  4. `standardUserRejectedFromAdminLogin`: Customer account on `/api/auth/admin/login` returns `403`.
  5. `wellnessAndTemplatesWorkForAuthenticatedUser`: `/api/templates`, `/api/wellness/activities`, `/api/wellness/hydration`, `/api/wellness/nutrition` return `200`; customer on `/api/admin/templates` returns `403`.
  6. `crossAccountIsolationEmailVerificationAndGroupInviteFlow`:
     - Registers User A (`verificationRequired=true`), blocks unverified login (`403`), enforces resend cooldown (`429`), verifies email via token (`200` + JWT), rejects token reuse (`400`).
     - Confirms fresh User A dashboard has `activeChallenges=0` and `totalCompletedTasks=0`.
     - Confirms User B cannot read User A's challenge (`404`).
     - User A creates group and sends email invitation to User B; public preview succeeds (`200`), User B explicitly accepts (`200`), and token reuse is rejected (`400`).

## 2. Frontend Production Build (`npm run build`)
- **Command**: `npm run build` (`vite build`)
- **Result**: Built cleanly in `4.36s` (`VerifyEmailPage`, `InviteAcceptPage`, `LoginPage`, `RegisterPage`, `AppLayout`-wrapped wellness pages, `AdminPortalPage`, `LandingPage`).
