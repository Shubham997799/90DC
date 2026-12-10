# 90DC — Health, Fitness & Nutrition Content Governance

## 1. Authoritative Nutrition References
- **ICMR-NIN — Dietary Guidelines for Indians (2024)**: https://www.nin.res.in/dietaryguidelines/
- **WHO — Healthy Diet Fact Sheet**: https://www.who.int/news-room/fact-sheets/detail/healthy-diet

## 2. Non-Certification & Educational Framing
- 90DC does **not** claim certification or endorsement by ICMR, NIN, WHO, or any government body.
- All meal ideas in `/app/nutrition` and on `/` are presented as:
  > *"Guideline-informed meal ideas based on published ICMR-NIN and WHO recommendations."*
- Meal suggestions cover Vegetarian, Eggetarian, Vegan, and Non-Vegetarian options with Indian regional staples, food-group diversity, and hydration tracking.
- No extreme calorie deficits, starvation plans, detox claims, or automatic supplement prescriptions are included.

## 3. Fitness Safety Guidance
- System templates support `BEGINNER`, `INTERMEDIATE`, and `ADVANCED` difficulty levels.
- Every fitness/mindfulness template includes `schedule_hint`, `equipment_needed`, `safety_guidance`, and scheduled rest-day support.
- Templates are general wellness programs, not medical rehabilitation, and advise consulting a qualified healthcare professional if the user has injuries or medical conditions.

## 4. Activity Tracking Transparency
- Daily steps, distance, active minutes, workouts, meditation, and stretching in `/app/tracker` (`wellness_activity_logs`) are **manually logged** by the user (`source_type = 'MANUAL'`).
- Native wearable sync (Android Health Connect / Apple Health) is explicitly labeled as on the future integration roadmap.
