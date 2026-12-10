# 90DC — Visual & 3D Design System

## 1. Creative Direction
- Inspired by Apple product storytelling, Fitbit activity clarity, and Lusion dimensional depth—adapted to an original bright, energetic 90DC identity.
- Light-first surfaces (`#f8fafc`, `#ffffff`, soft indigo/emerald accents `#2563eb`, `#7c3aed`, `#10b981`) rather than an all-dark site.

## 2. Lifestyle Photography Asset Library (`frontend/public/images/`)
- `hero-fitness.jpg`: Morning runner outdoors (Hero & Login split-screen)
- `yoga-mindfulness.jpg`: Yoga & mindfulness session (About/Mindfulness & Register split-screen)
- `strength-gym.jpg`: Strength & core training (Fitness hub & Public Fitness section)
- `nutrition-meal.jpg`: Balanced whole-food bowl (Public Nutrition section)
- `friends-running.jpg`: Diverse friends jogging outdoors (Public Friends & Squads section)

## 3. Multi-Scene Interactive 3D (`Wellness3DScenes.jsx` & `Hero3DScene.jsx`)
- `Hero3DScene`: Dimensional 90-day emblem accent in the hero.
- `Wellness3DCard variant="fitness"`: Interactive 3D dumbbell & plates.
- `Wellness3DCard variant="nutrition"`: Interactive 3D balanced meal plate & hydration bottle.
- `Wellness3DCard variant="trophy"`: Interactive 3D achievement trophy & 90-day milestone ring.
- All 3D scenes respond to cursor movement, avoid chaotic continuous spinning, and provide static fallbacks when `prefers-reduced-motion: reduce` is active.
