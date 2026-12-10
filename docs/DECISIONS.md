# Architecture & Engineering Decisions — 90DC

1. **Java 8 + Spring Boot 2.7.18 Retained:** Local JDK is `jdk-1.8`. Upgrading to Java 21 / Spring Boot 3.x is deferred to a separate isolated track as recommended in Part 13 so we do not risk breaking production stability during feature expansion.
2. **Three.js + React Three Fiber (`@react-three/fiber` v9) for React 19:** Selected for native WebGL 3D scenes with lazy-loading (`React.lazy`), GPU resource disposal, and clean static fallback when WebGL is unavailable or `prefers-reduced-motion` is enabled.
3. **Redis with Graceful In-Memory Fallback:** `spring-boot-starter-data-redis` (Lettuce) is configured with cache-aside and automatic fallback if a local/managed Redis instance is not running, ensuring zero downtime in environments without Redis.
4. **Normalized Group Leaderboard Formula:** Score = `(min(tasksCompleted, dailyTarget) / dailyTarget) * 100` per eligible active day + consistency streak bonus (capped), averaged over eligible non-rest days. Creating 50 extra tasks in one day cannot inflate score beyond 100% of the agreed `dailyTarget`.
5. **Immutable Applied Migrations:** `V1` and `V2` remain untouched; all new tables/columns/indexes go into `V3__platform_expansion.sql`.
