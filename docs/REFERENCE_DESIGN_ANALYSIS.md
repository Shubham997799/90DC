# Reference Design Analysis — 90DC (2027)

## Reference Source & Scope Limitation
- **Supplied Reference:** `https://youtu.be/i9t8gdaBsTg?si=M2_5nYptoyHh6CmA`
- **Accessible Metadata:** YouTube video ID `i9t8gdaBsTg`, titled *"How to create 3D Website Designs With No Code"* (demonstrating Spline + Framer interactive 3D web design workflows).
- **Recorded Limitation:** Direct frame-by-frame video playback was not executed in a live browser during this audit. Per engineering policy, no unverified frame-level visual claims are fabricated. Observations below synthesize the documented Spline/Framer 3D spatial web principles with the 90DC Design Direction (Part 2).

## 1. Observed Visual Design Principles
- **Spatial Depth Over Flatness:** Foreground typography and CTAs sit cleanly in front of a deep, dimensional 3D centerpiece rather than competing with busy 2D backgrounds.
- **Controlled, User-Driven Motion:** 3D objects respond to cursor movement, hover, drag, or scroll rather than running continuous distracting loops.
- **Studio Lighting & Physical Materials:** Soft key/rim lighting, subtle reflections, and matte/metallic/glass-like PBR materials create realism without neon glare.

## 2. Hero-Section Composition
- **Foreground Layer:** High-contrast headline (`CHALLENGE YOUR LIMITS.`), concise subheading (`90 Days. One Mission. A Better You.`), and two clear actions (`Start Your Journey`, `Explore 90DC`).
- **Midground 3D Centerpiece:** An original 90DC dimensional sculpture — a precision **90-segment orbital chrono-ring & crystalline monolith** symbolizing 90 days of compounding discipline, tilted subtly toward the user's cursor.
- **Background Layer:** Deep midnight navy (`#050816` → `#0b1128`) canvas with restrained radial atmospheric glow (`#4f46e5` / `#06b6d4` accents) and zero particle clutter.

## 3. 3D Object & Dimensional Layout Techniques
- Built natively in **Three.js / React Three Fiber** (`three`, `@react-three/fiber`, `@react-three/drei`) with lazy-loaded WebGL canvas, demand/damped camera & pointer parallax, and `prefers-reduced-motion` + WebGL fallback.
- Perspective-tilted showcase cards (CSS 3D `perspective(1200px) rotateX/Y` on hover) for operational previews so WebGL is reserved for high-impact spatial storytelling.

## 4. Interaction & Movement Patterns
- **Cursor Parallax:** Gentle damped interpolation (`lerp`) on the 3D centerpiece and camera rig.
- **Scroll-Linked Progression:** Controlled camera/ring rotation tied to scroll progress through the 5-stage journey (*Discover → Create → Commit → Track → Transform*).
- **Stable Resting State:** When the visitor is idle, the composition remains calm and legible.

## 5. Typography, Backgrounds, Lighting & Materials
- **Palette:** Deep Navy (`#050816`, `#0b1120`), Midnight Blue (`#111c3a`), Electric Indigo/Violet (`#6366f1`, `#7c3aed`), Restrained Cyan (`#06b6d4`), Crisp White (`#f8fafc`).
- **Typography:** `Inter` with tight display tracking (`-0.03em`) and generous vertical rhythm.
- **Materials:** Satin anodized metal, frosted translucent glass accents, subtle rim lighting.

## 6. Translation to 90DC Brand & Feature Triage
### Adopt
- Mouse-reactive 3D centerpiece with damped parallax.
- Clear foreground/midground/background layering.
- Scroll-linked storytelling across product pillars.
- Restrained dark-navy luxury SaaS aesthetic.

### Do Not Adopt
- Continuous idle spinning/bouncing animations.
- Heavy particle fields or flashing neon gradients.
- Autoplay video/audio or infinite auto-scrolling carousels.
- Unoptimized external no-code iframes that block initial paint.
