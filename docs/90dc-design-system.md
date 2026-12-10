# 90DC — Design System (`docs/90dc-design-system.md`)

## 1. Brand Personality
Energetic, structured, human-first, trustworthy, and progress-oriented—combining Apple-style editorial pacing with Linear-grade dashboard clarity.

## 2. Color System
- **Primary Brand**: Cobalt `#2563eb` & Indigo `#4f46e5`
- **Motion / Milestone Accent**: Cyan `#06b6d4`
- **Fitness / Success**: Emerald `#059669`
- **Nutrition / Energy**: Amber `#d97706`
- **Surfaces (Light)**: Canvas `#f8fafc`, Card `#ffffff`, Muted Surface `#f1f5f9`, Border `#e2e8f0`
- **Surfaces (Admin Deep Navy)**: Sidebar `#0f172a`, Active `#1e3a8a`

## 3. Typography
- **Display & Headings**: `Plus Jakarta Sans` (weights 600, 700, 800; tight tracking `-0.03em`)
- **UI & Body**: `Inter` (weights 400, 500, 600, 700; `tabular-nums` for KPI metrics)

## 4. Layout & Motion
- **Sticky Headers**: Always use `overflow-x: clip` on root/shell wrappers so `position: sticky` never detaches.
- **Touch Targets**: Minimum `44px` interactive height on buttons/inputs/checkboxes.
- **Reduced Motion**: Respect `prefers-reduced-motion: reduce` across CSS transitions, scroll reveals, and Three.js loops.
