# 90DC — Baseline Audit & Root-Cause Inventory

## 1. Current Architecture
- **Frontend**: React 19, Vite 8, React Router DOM 7, Bootstrap 5, Chart.js, Three.js + `@react-three/fiber` + `@react-three/drei`, Lucide React.
- **Backend**: Java 8, Spring Boot 2.7.18, Spring Security + JWT, Flyway (V1–V7), MySQL/TiDB, Redis (optional fallback), TransactionalEmailService (`resend`, `brevo`, `smtp`, `dev`).

## 2. Issues Identified in Baseline
1. **Authentication Split**: Separate `/admin/login` existed and `/login` rejected admin accounts instead of routing authenticated roles cleanly from a single `/login` entry point.
2. **Sticky Header & Drawer Behavior**: `.app-shell` and `.landing-root` used `overflow-x: hidden`, which breaks `position: sticky` on headers in Chromium, and mobile drawers lacked `Escape` key handling.
3. **3D Reliability & Hero Storytelling**:
   - `Hero3DScene.jsx` rendered a blocky `"90DC"` box instead of a cohesive Apple/Lusion-inspired 90-day progress & milestone sculpture tied to scroll progress.
   - `Wellness3DScenes.jsx` used `<Environment preset="city" />` which fetches remote HDR assets over the network and can stall/blank in restricted environments.
4. **Typography & Design System**: Only `Inter` was loaded; lacked a dedicated display typeface (`Plus Jakarta Sans`) and unified design tokens across public, customer, and admin surfaces.
5. **Admin Portal & Sidebar**: Basic flat sidebar without grouped sections, collapse support, or refined enterprise hierarchy.
