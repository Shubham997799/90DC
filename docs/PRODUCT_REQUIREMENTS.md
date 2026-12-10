# Product Requirements Document — 90DC (2027)

## Brand Identity
- **Name:** 90DC — Challenge Your Limits
- **Tagline:** 90 Days. One Mission. A Better You.
- **Product Pillars:**
  1. **Public 3D Marketing Experience (`/`)** — Futuristic 3D showcase, interactive 90-day demo, plans, FAQ, privacy/security, direct registration/login.
  2. **Customer Application (`/dashboard`, `/challenges`, `/tasks`, `/calendar`, `/analytics`, `/journal`, `/profile`, `/settings`)** — Habit & 90-day challenge execution, guided onboarding, reusable templates, XP & levels, daily/weekly missions, shareable achievement certificates, data export & account deletion.
  3. **Super Admin Portal (`/admin/**`)** — Real database-driven BI metrics (DAU/WAU/MAU, retention, enrollments, completions), customer & challenge management, moderation/reports, security & audit logs, global configuration, CSV export, strict RBAC (`SUPER_ADMIN`, `ADMIN`, `SUPPORT`, `ANALYST`).
  4. **Social Multiplayer System (`/social`, `/groups/**`)** — Friendships by username, invite links, private challenge groups (2–20 participants), fair normalized server-side leaderboards, progress reactions, group messages, block/report.

## Non-Negotiable Constraints
- Preserve all existing user data and 12 Flyway-migrated tables (`V1`, `V2`).
- Never modify `V1__init_schema.sql` or `V2__seed_defaults.sql`; use forward migrations (`V3+`).
- Zero fabricated customer testimonials, zero hardcoded fake admin/analytics numbers.
- Respect `prefers-reduced-motion` and provide static fallbacks for WebGL.
