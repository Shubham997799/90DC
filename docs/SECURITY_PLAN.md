# Security Plan — 90DC

## Reference Standards
Aligned with **OWASP ASVS 5.0** and **OWASP API Security Top 10**.

## Key Controls
1. **Authentication & Tokens:**
   - BCrypt password hashing (cost 10) + Google OAuth2 ID token verification.
   - Short-lived JWT access tokens + rotating `refresh_tokens` stored as SHA-256 hashes in DB with revocation on logout/rotation.
   - Single-use expiring password reset tokens & email verification tokens.
   - Optional TOTP MFA for customers; mandatory MFA/step-up verification support for `SUPER_ADMIN` / `ADMIN` accounts.
2. **Authorization & IDOR Prevention:**
   - Strict `@PreAuthorize` / role checks on `/api/admin/**` (`SUPER_ADMIN`, `ADMIN`, `SUPPORT`, `ANALYST`).
   - Super-admin accounts cannot be created via `/api/auth/register`.
   - Every customer resource (`challenges`, `tasks`, `journals`, `notifications`, `groups`) verifies ownership or active membership server-side.
   - Private journals, password hashes, MFA secrets, and reset/refresh tokens are never exposed to admins.
3. **Abuse & Transport Protection:**
   - Login & sensitive endpoint rate limiting (Redis-backed with in-memory fallback).
   - Strict CORS allowlist (`app.cors.allowed-origins`).
   - Security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Content-Security-Policy`).
   - Global exception handler sanitizes internal stack traces.


## V5 Security & Privacy Controls
- All `/api/wellness/**` endpoints require authenticated JWT context and scope all queries/writes strictly to `authService.getCurrentUser().getId()`.
- `/api/admin/templates/**` requires `SUPER_ADMIN`, `ADMIN`, `SUPPORT`, or `ANALYST` for reads and `SUPER_ADMIN` or `ADMIN` for creation/publish toggles, with `AdminAuditLog` entries recorded on every mutation.
- Health/dietary preferences (`user_wellness_preferences`) are consent-based and never exposed to public endpoints.
