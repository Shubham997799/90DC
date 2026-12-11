-- V5: Fitness, Mindfulness, Nutrition, Hydration, Activity Tracking & Template Governance

ALTER TABLE challenge_templates
    ADD COLUMN difficulty VARCHAR(20) NOT NULL DEFAULT 'BEGINNER' AFTER icon,
    ADD COLUMN schedule_hint VARCHAR(120) AFTER difficulty,
    ADD COLUMN equipment_needed VARCHAR(160) AFTER schedule_hint,
    ADD COLUMN safety_guidance VARCHAR(400) AFTER equipment_needed,
    ADD COLUMN xp_reward INT NOT NULL DEFAULT 300 AFTER safety_guidance,
    ADD COLUMN is_published TINYINT(1) NOT NULL DEFAULT 1 AFTER xp_reward;

CREATE TABLE wellness_activity_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    log_date DATE NOT NULL,
    steps INT NOT NULL DEFAULT 0,
    distance_km DOUBLE NOT NULL DEFAULT 0.0,
    active_minutes INT NOT NULL DEFAULT 0,
    workout_type VARCHAR(60),
    workout_duration_minutes INT NOT NULL DEFAULT 0,
    meditation_minutes INT NOT NULL DEFAULT 0,
    stretching_minutes INT NOT NULL DEFAULT 0,
    source_type VARCHAR(30) NOT NULL DEFAULT 'MANUAL',
    notes VARCHAR(300),
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_wal_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY uk_wal_user_date (user_id, log_date),
    INDEX idx_wal_user_date (user_id, log_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE hydration_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    log_date DATE NOT NULL,
    water_ml INT NOT NULL DEFAULT 0,
    target_ml INT NOT NULL DEFAULT 2500,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_hl_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY uk_hl_user_date (user_id, log_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE meal_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    log_date DATE NOT NULL,
    meal_slot VARCHAR(20) NOT NULL,
    title VARCHAR(160) NOT NULL,
    food_groups VARCHAR(200),
    dietary_type VARCHAR(30),
    notes VARCHAR(300),
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_ml_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_ml_user_date (user_id, log_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE meal_plan_templates (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(160) NOT NULL,
    meal_slot VARCHAR(20) NOT NULL,
    dietary_type VARCHAR(30) NOT NULL,
    regional_cuisine VARCHAR(60) NOT NULL,
    food_groups VARCHAR(200) NOT NULL,
    description VARCHAR(400) NOT NULL,
    source_reference VARCHAR(200) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE user_wellness_preferences (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    dietary_preference VARCHAR(30) NOT NULL DEFAULT 'VEGETARIAN',
    regional_cuisine VARCHAR(60) NOT NULL DEFAULT 'Pan-Indian',
    allergies VARCHAR(255),
    daily_step_goal INT NOT NULL DEFAULT 7500,
    daily_water_goal_ml INT NOT NULL DEFAULT 2500,
    difficulty_level VARCHAR(20) NOT NULL DEFAULT 'BEGINNER',
    wellness_goals VARCHAR(255),
    consent_given TINYINT(1) NOT NULL DEFAULT 1,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_uwp_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Seed additional starter/intermediate/advanced Fitness, Mindfulness, Hydration & Nutrition templates
INSERT INTO challenge_templates (title, description, category_id, duration_days, daily_target, icon, difficulty, schedule_hint, equipment_needed, safety_guidance, xp_reward, tasks_json, is_premium)
SELECT '7-Day Morning Yoga & Mobility Starter', 'Gentle morning flow and breathwork to build flexibility without strain.', id, 7, 2, 'HeartPulse', 'BEGINNER', '15-20 mins every morning', 'Yoga mat', 'Move within a pain-free range; consult a clinician if you have acute joint injury.', 150,
'["15-minute beginner yoga flow","5-minute box breathing"]', 0
FROM challenge_categories WHERE name = 'Fitness' LIMIT 1;

INSERT INTO challenge_templates (title, description, category_id, duration_days, daily_target, icon, difficulty, schedule_hint, equipment_needed, safety_guidance, xp_reward, tasks_json, is_premium)
SELECT '14-Day Daily Hydration & Walking Habit', 'Build consistent daily hydration and outdoor walking momentum.', id, 14, 2, 'Footprints', 'BEGINNER', 'Morning walk + hourly water', 'Comfortable shoes & bottle', 'Adjust step goals to your comfort; hydrate steadily across the day.', 250,
'["Walk 30 minutes outdoors","Log 2.5L daily hydration"]', 0
FROM challenge_categories WHERE name = 'Health' LIMIT 1;

INSERT INTO challenge_templates (title, description, category_id, duration_days, daily_target, icon, difficulty, schedule_hint, equipment_needed, safety_guidance, xp_reward, tasks_json, is_premium)
SELECT '30-Day Balanced Plate & Home Cooking', 'Guideline-informed meal variety featuring whole grains, pulses, vegetables, and fruits.', id, 30, 3, 'Sparkles', 'BEGINNER', '3 balanced meals daily', 'Basic kitchen', 'General wellness education informed by ICMR-NIN 2024 & WHO Healthy Diet guidance.', 450,
'["Include 2+ vegetable/fruit servings","Prepare 1 home-cooked balanced meal","Avoid sugary beverages"]', 0
FROM challenge_categories WHERE name = 'Health' LIMIT 1;

INSERT INTO challenge_templates (title, description, category_id, duration_days, daily_target, icon, difficulty, schedule_hint, equipment_needed, safety_guidance, xp_reward, tasks_json, is_premium)
SELECT '60-Day Mindfulness & Digital Recovery', 'Daily meditation, gratitude reflection, and evening screen wind-down.', id, 60, 3, 'Sparkles', 'INTERMEDIATE', 'Morning & evening 10 mins', 'None', 'Focus on steady breathing and restful sleep routines.', 700,
'["10-minute guided or silent meditation","Write 3 gratitude notes","30-minute screen-free wind-down"]', 0
FROM challenge_categories WHERE name = 'Personal Development' LIMIT 1;

-- Seed guideline-informed meal ideas (ICMR-NIN 2024 & WHO Healthy Diet)
INSERT INTO meal_plan_templates (title, meal_slot, dietary_type, regional_cuisine, food_groups, description, source_reference) VALUES
('Moong Dal Chilla with Mint Chutney & Curd', 'BREAKFAST', 'VEGETARIAN', 'North Indian', 'Pulses, Fermented Dairy, Herbs', 'Protein-rich lentil crepes paired with probiotic curd and fresh coriander-mint chutney.', 'ICMR-NIN Dietary Guidelines for Indians 2024; WHO Healthy Diet'),
('Vegetable Poha with Peanuts & Lemon', 'BREAKFAST', 'VEGAN', 'West Indian', 'Whole Grains, Vegetables, Nuts', 'Flattened rice cooked with peas, carrots, onions, roasted peanuts, and vitamin-C rich lemon.', 'ICMR-NIN Dietary Guidelines for Indians 2024'),
('Idli, Sambar & Coconut-Coriander Chutney', 'BREAKFAST', 'VEGAN', 'South Indian', 'Fermented Grains, Pulses, Vegetables', 'Steamed fermented rice-lentil cakes with vegetable-loaded sambar for gut-friendly energy.', 'ICMR-NIN Dietary Guidelines for Indians 2024'),
('Masala Omelette with Multigrain Toast & Tomato', 'BREAKFAST', 'EGGETARIAN', 'Pan-Indian', 'Eggs, Whole Grains, Vegetables', 'Two-egg vegetable omelette with whole-wheat toast and sliced cucumber/tomato.', 'WHO Healthy Diet; ICMR-NIN 2024'),
('2 Phulkas, Yellow Dal Tadka, Bhindi & Salad', 'LUNCH', 'VEGETARIAN', 'North Indian', 'Whole Grains, Pulses, Green Vegetables', 'Balanced thali portioning half the plate with vegetables and salad alongside dal and roti.', 'ICMR-NIN My Plate for the Day 2024'),
('Brown Rice, Rajma Masala, Cucumber Raita & Greens', 'LUNCH', 'VEGETARIAN', 'North Indian', 'Whole Grains, Legumes, Dairy, Vegetables', 'Fiber-rich kidney beans with unpolished rice and cooling cucumber yogurt.', 'ICMR-NIN Dietary Guidelines for Indians 2024'),
('Grilled Fish Curry, Red Rice & Stir-Fried Beans', 'LUNCH', 'NON_VEGETARIAN', 'Coastal / South Indian', 'Fish, Whole Grains, Vegetables', 'Omega-rich fish prepared with minimal oil alongside high-fiber rice and green beans.', 'WHO Healthy Diet; ICMR-NIN 2024'),
('Roasted Chana, Seasonal Fruit & Spiced Buttermilk', 'SNACK', 'VEGETARIAN', 'Pan-Indian', 'Pulses, Fruit, Dairy', 'Crunchy roasted chickpeas with seasonal whole fruit and hydrating chaas.', 'ICMR-NIN Water & Snack Guidance 2024'),
('Sprouted Moong Salad with Pomegranate & Lime', 'SNACK', 'VEGAN', 'Pan-Indian', 'Sprouted Legumes, Fruit', 'Freshly sprouted green gram tossed with diced cucumber, tomato, and pomegranate.', 'ICMR-NIN Dietary Guidelines for Indians 2024'),
('Millet Khichdi with Mixed Vegetables & Ghee', 'DINNER', 'VEGETARIAN', 'Pan-Indian', 'Millets, Pulses, Vegetables', 'Light, easily digestible millet-lentil one-pot meal rich in micronutrients.', 'ICMR-NIN Dietary Guidelines for Indians 2024'),
('Grilled Paneer / Tofu Tikka Bowl with Quinoa & Greens', 'DINNER', 'VEGETARIAN', 'Pan-Indian', 'Dairy/Soy, Whole Grains, Vegetables', 'Balanced protein and colorful roasted bell peppers, broccoli, and spinach.', 'WHO Healthy Diet'),
('Tandoori Chicken Breast, Millet Roti & Kachumber', 'DINNER', 'NON_VEGETARIAN', 'North Indian', 'Lean Poultry, Millets, Raw Vegetables', 'Lean grilled protein paired with high-fiber millet flatbread and fresh salad.', 'ICMR-NIN Dietary Guidelines for Indians 2024; WHO Healthy Diet');
