# Implementation Roadmap — 90DC

- **Phase 0:** Codebase & reference audit, documentation suite (`docs/*.md`).
- **Phase 1:** 90DC brand identity + Futuristic 3D Public Marketing Website (`/`) using lazy-loaded Three.js / React Three Fiber, controlled mouse/scroll parallax, interactive 90-day demo, plans, FAQ, privacy/security.
- **Phase 2:** Customer App enhancements (guided onboarding, reusable templates, XP & levels, daily/weekly missions, shareable achievement certificates, account data export & deletion, PWA manifest).
- **Phase 3:** Super Admin Portal (`/admin`) with real database BI metrics (DAU/WAU/MAU, retention, enrollments, completion rates), user/challenge management, moderation reports, audit logs, system health, global config, CSV export, and strict RBAC.
- **Phase 4:** Social & Multiplayer Challenge System (friendships by `@username`, invite links, private groups 2–20, group challenges, normalized fair server-side leaderboard engine, reactions, messages, block/report).
- **Phase 5:** Redis caching (cache-aside, TTL jitter, invalidation, graceful fallback), SQL composite indexes, transactional outbox & background processing, security hardening (refresh token rotation, rate limiting, security headers, TOTP MFA).
- **Phase 6:** Automated tests (Spring Boot JUnit/MockMvc + React build & verification), end-to-end verification, and documentation update.
