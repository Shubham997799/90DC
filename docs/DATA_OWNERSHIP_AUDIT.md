# 90DC — Customer Data Ownership & Isolation Audit

## 1. Identity Resolution Chain
`JWT Subject (email)` -> `JwtAuthFilter` -> `CustomUserDetailsService` -> `CustomUserPrincipal` -> `AuthService.getCurrentUser()` -> Service & Repository queries scoped by `user.getId()`.

## 2. Findings & Fixes
1. **`AnalyticsService.getReport` (`challengeId` scope)**:
   - **Issue**: Line 148 called `completionRepository.findByChallengeIdAndScheduledDateBetween(challengeId, fetchStart, end)` without filtering by `user.getId()`.
   - **Fix**: Replaced with `findByChallengeIdAndUserIdAndScheduledDateBetween(challengeId, user.getId(), fetchStart, end)` in `TaskCompletionRepository.java` and `AnalyticsService.java`.
2. **`DemoDataSeeder.java` Isolation**:
   - **Issue**: Unconditional seeding could seed demo data in non-demo environments.
   - **Fix**: Added `@Value("${app.demo.seed-enabled:true}")` gate so demo customer records (`demo@90days.app`) only populate when explicitly enabled and never touch newly registered accounts.
3. **Public Marketing Isolation (`publicDemoFixtures.js`)**:
   - Moved all public preview metrics into `frontend/src/data/publicDemoFixtures.js` with visible notice `"Illustrative sample data — for product demonstration only."`, zero database queries to customer records.
4. **Layout Consistency**:
   - Wrapped `FitnessWellnessPage`, `NutritionPage`, and `ActivityTrackerPage` in `AppLayout` so every `/app/*` page uses the identical customer shell.
