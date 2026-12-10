# 90DC — Implementation Status

## 1. Public Marketing Experience (`/`)
- Bright multi-section product showcase with 5 original lifestyle photographs, 3+ distinct interactive 3D scenes (`Hero3DScene` + `Wellness3DScenes`), interactive Day 24 habit & rest-day demo, and **FREE — ₹0** plan only.
- Zero internal database/SQL/Hibernate/Redis cards on public routes.

## 2. Auth & Guided Onboarding (`/login`, `/register`, `/app/onboarding`)
- Split-screen Login and Registration with lifestyle photography, Google Sign-In support, terms/wellness notice consent, and 8-step guided onboarding (`/app/onboarding`) saving `UserWellnessPreferences` and optionally launching a starter template.

## 3. Customer Application (`/app/*`)
- Core modules: Dashboard (with Daily Steps, Hydration & Fitness quick strip), My Challenges, Challenge Form/Details, Daily Tasks, 90-Day Calendar, Analytics, Daily Journal, Activity History, Notifications, Profile, Settings, Friends & Squads.
- Expanded Wellness modules:
  - `/app/fitness` (`FitnessWellnessPage.jsx`): System challenge templates with difficulty filters, schedule hints, equipment notes, and safety guidance.
  - `/app/nutrition` (`NutritionPage.jsx`): ICMR-NIN 2024 & WHO-informed meal ideas, meal logging, and daily hydration tracker.
  - `/app/tracker` (`ActivityTrackerPage.jsx`): Fitbit-inspired manual daily activity, steps, distance, active minutes, meditation, and stretching tracker.

## 4. Super Admin Portal (`/admin/login`, `/admin/dashboard`)
- Strictly isolated from customer controls (`Add Task`, `New Challenge`, `Daily Journal`).
- Includes Business Overview, User Management, System Challenge Template Governance (`GET/POST /api/admin/templates`, `PATCH /api/admin/templates/{id}/publish`), Badge Management, Moderation Reports, System Health, Audit Logs, and Global Configs.


## 5. Security, Isolation & Email Verification Repair (V6)
- **Customer Data Isolation**: `AnalyticsService` scopes `challengeId` completion queries by `user.getId()`; `DemoDataSeeder` is gated by `app.demo.seed-enabled`.
- **Canonical Auth & Admin Separation**: `GuestOnlyRoute` prevents authenticated re-entry on `/login`, `/register`, and `/admin/login`; `api.js` routes expired `/admin/*` sessions to `/admin/login`; explicit `/admin/*` routes map to `AdminPortalPage` sections.
- **Email Verification & Group Invitations**: `TransactionalEmailService` (`resend` / `brevo` / `dev`), `V6__email_verification_and_invitations.sql`, `/verify-email`, `/invite`, and scheduled token/log cleanup.
- **Public Demo Isolation**: `frontend/src/data/publicDemoFixtures.js` isolates marketing previews with `"Illustrative sample data — for product demonstration only."`
