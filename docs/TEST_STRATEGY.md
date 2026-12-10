# Test Strategy — 90DC

## Backend Verification
- Spring Boot JUnit 5 + MockMvc tests (`mvn test`) covering:
  - Auth flows (register, login, duplicate email rejection, JWT validation).
  - Authorization & IDOR protection (user A cannot access user B's challenges/tasks; standard `USER` receives `403` on `/api/admin/**`).
  - Normalized group leaderboard scoring formula (prevents task-inflation gaming, handles rest days & ties fairly).
  - Rate limiting & security headers.
- Flyway forward migration verification (`V1` → `V2` → `V3`) against live MySQL (`ninety_days_db`).

## Frontend Verification
- `npm run build` (Vite 8 production bundle + chunk splitting verification, zero compile/import errors).
- `prefers-reduced-motion` and WebGL fallback verification for the 3D public landing page.
- Live API integration smoke tests against running Spring Boot + MySQL.
