# 90DC — Canonical Route Map

## Public Routes
| Path | Component / Guard | Purpose |
|---|---|---|
| `/` | `LandingPage` (Public) | Marketing website with isolated `publicDemoFixtures.js` |
| `/login` | `GuestOnlyRoute` -> `LoginPage` | Single canonical customer login (email/password + Google) |
| `/register` | `GuestOnlyRoute` -> `RegisterPage` | Customer registration + email verification notice |
| `/verify-email` | `VerifyEmailPage` | Consumes single-use email verification token |
| `/invite` | `InviteAcceptPage` | Safe group invitation preview & explicit acceptance |
| `/forgot-password`, `/reset-password` | Public | Password recovery flow |

## Customer Routes (`CustomerRouteGuard` + `AppLayout`)
- `/app/dashboard`, `/app/onboarding`, `/app/challenges`, `/app/challenges/new`, `/app/challenges/:id`, `/app/challenges/:id/edit`
- `/app/fitness`, `/app/nutrition`, `/app/tracker`, `/app/templates`, `/app/tasks`, `/app/calendar`
- `/app/social`, `/app/analytics`, `/app/journal`, `/app/activity`, `/app/notifications`, `/app/profile`, `/app/settings`
- Legacy routes (`/dashboard`, `/challenges`, `/tasks`, etc.) redirect to `/app/*`.

## Admin Routes (`AdminRouteGuard` + `AdminLayout`)
- `/admin/login` (`GuestOnlyRoute` -> `AdminLoginPage`)
- `/admin/dashboard`, `/admin/users`, `/admin/analytics`, `/admin/challenges`, `/admin/engagement`, `/admin/achievements`, `/admin/badges`, `/admin/system-health`, `/admin/audit-logs`
