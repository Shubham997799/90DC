# 90DC — Authentication & Session Audit

## 1. Root Causes Identified & Fixed
1. **Admin 401 Redirect Leak (`frontend/src/services/api.js`)**:
   - **Root Cause**: The Axios 401 interceptor only skipped `/login` and `/register` and unconditionally redirected to `/login`, sending `/admin/*` sessions or failed `/admin/login` attempts to the customer login screen.
   - **Fix**: Updated `api.js` to recognize `/admin/login` and `/verify-email` as auth paths and redirect expired `/admin/*` sessions to `/admin/login`.
2. **Duplicate Login Entry / Authenticated Re-Entry (`App.jsx`, `ProtectedRoute.jsx`)**:
   - **Root Cause**: `/login`, `/register`, and `/admin/login` rendered login forms even for already-authenticated users, and had no safe `?redirect=` handling.
   - **Fix**: Added `GuestOnlyRoute` redirecting authenticated customers to `/app/dashboard` and admins to `/admin/dashboard`. Added `CustomerRouteGuard` (`ProtectedRoute`) and `AdminRouteGuard` (`AdminRoute`) plus open-redirect-safe `?redirect=` handling in `LoginPage.jsx`.
3. **Unverified Password Account Access (`AuthService.java`)**:
   - **Root Cause**: `register()` previously issued an active JWT immediately without verifying the user's email address.
   - **Fix**: `register()` now creates accounts with `emailVerified = false`, generates a 32-byte SecureRandom token stored as SHA-256 hash in `email_verification_tokens`, dispatches a verification email, and `login()` blocks unverified password accounts (`403 EMAIL_NOT_VERIFIED`). Google OAuth validates `payload.getEmailVerified()`.
4. **Logout Flow (`AuthContext.jsx`, `AuthService.java`)**:
   - Revokes backend refresh tokens (`POST /api/auth/logout`), clears `localStorage` (`nd_token`, `nd_user`) and `sessionStorage`, resets React `user` state, and redirects via `window.location.replace('/')`.
