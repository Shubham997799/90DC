# 90DC — Page-by-Page & API Implementation Audit (Phase 0)

| Route / Area | Current State Before Transformation | Gap Identified | Action Required |
|---|---|---|---|
| `/` (`LandingPage.jsx`) | Dark-themed (`#050816`), mentions "Database-Backed Insights", shows Pro & Team paid plans | Must be bright/colourful (white/soft-light + blue/violet/cyan), remove all backend/SQL/DB terminology, show **only Free Plan (₹0)** | Full bright 3D redesign + 17 customer-benefit sections |
| `/app/*` vs `/dashboard` | Customer pages live at `/dashboard`, `/challenges`, etc. with older Bootstrap card styling | Need `/app/*` namespace (with legacy redirects), upgraded unified design system, and friends' shared updates on dashboard | Upgrade `theme.css` + all 20 customer pages + `/app/*` routes |
| `/admin` (`AdminPortalPage.jsx`) | Reused customer `AppLayout` (`Navbar` with "New Challenge", `Sidebar` with customer links!), no `/admin/login` | **Critical:** Admin must NEVER see customer controls or reuse `AppLayout`; needs separate `/admin/login`, `AdminLayout`, `AdminSidebar`, Badge Management, Product Engagement, System Performance | Build separate `AdminLoginPage`, `AdminLayout`, `AdminSidebar`, and full BI modules |
| Logout Flow | `logout()` clears `localStorage` and leaves user on `/login` | Must revoke refresh token via backend, clear cached state, and navigate to `/` with `{ replace: true }` | Update `AuthContext.logout()` + `POST /api/auth/logout` |
| Product Analytics | Only `activity_logs` existed; no funnel/feature telemetry | Need dedicated `product_events` table + `POST /api/events` + Admin engagement reports | Add `V4__analytics_and_badges.sql`, `ProductEvent`, and telemetry |
| Badge Management | `achievement_definitions` read-only from V2 | Admin needs to create, edit, publish/unpublish badges and view unlock counts | Extend `achievement_definitions` in V4 + Admin Badge CRUD |
| API Latency Telemetry | No real request latency tracking | Admin System Health needs real P50/P95/P99 latency and error-rate tracking | Add `ApiMetricsFilter` recording real request durations |
