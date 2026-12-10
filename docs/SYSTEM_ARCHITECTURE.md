# System Architecture — 90DC

## High-Level Architecture
90DC is structured as a **modular monolith** backend (Java 8 / Spring Boot 2.7.18) paired with a code-split **React 19 + Vite 8** SPA frontend, backed by **MySQL/MariaDB (TiDB Cloud compatible)** and **Redis** (optional/graceful fallback).

## Backend Domain Modules (`com.ninetydays`)
- `auth` — Registration, Login, Google OAuth2 ID token verification, Email verification, Refresh token rotation & revocation, MFA (TOTP), Login rate limiting.
- `users` — Profile, settings, theme, XP/levels, onboarding state, GDPR data export & account deletion.
- `challenges` & `templates` — Personal challenges, reusable challenge templates, 90-day calendar (`challenge_days`).
- `tasks` — Recurring daily/weekly & one-time tasks, duplicate-safe `task_completions`, daily/weekly missions.
- `analytics` & `streaks` — Real-time dashboard, custom range reports, achievements, shareable certificates.
- `social` — Friendships (`@username`), invite links, private groups, group challenges, normalized server-side leaderboard engine, reactions, messages, moderation reports/blocks.
- `admin` — Role-gated (`SUPER_ADMIN`, `ADMIN`, `SUPPORT`, `ANALYST`) BI metrics, user/challenge management, audit trail, system health, global config.
- `cache` & `jobs` — Redis cache-aside with graceful fallback + durable outbox/notification processing.

## Frontend Experience Architecture (`c:\90DC\frontend\src`)
- **Public Marketing Site:** `/` (lazy-loaded Three.js 3D hero, interactive 90-day demo, pricing, FAQ, privacy/security).
- **Customer App:** `/dashboard`, `/challenges`, `/tasks`, `/calendar`, `/analytics`, `/journal`, `/activity`, `/notifications`, `/profile`, `/settings`, `/social`, `/groups/:id`, `/onboarding`.
- **Admin Portal:** `/admin` (Overview, Users, Challenges, Moderation, Audit Logs, System Health, Settings).


## V5 Wellness, Nutrition, Activity & Template Governance Additions
- **Database (`V5__wellness_nutrition_activity.sql`)**:
  - Extended `challenge_templates` with `difficulty`, `schedule_hint`, `equipment_needed`, `safety_guidance`, `xp_reward`, `is_published`.
  - Added `wellness_activity_logs`, `hydration_logs`, `meal_logs`, `meal_plan_templates`, `user_wellness_preferences`.
- **REST Endpoints**:
  - `GET/POST /api/wellness/activities` — Manual daily steps, distance, active minutes, workouts, meditation, and stretching.
  - `GET/POST /api/wellness/hydration` — Daily water intake tracking against user goal.
  - `GET /api/wellness/nutrition`, `POST /api/wellness/meals` — Guideline-informed meal ideas & user meal logging.
  - `GET/PUT /api/wellness/preferences` — Onboarding & wellness preference storage.
  - `GET/POST /api/admin/templates`, `PATCH /api/admin/templates/{id}/publish` — Admin template governance.
