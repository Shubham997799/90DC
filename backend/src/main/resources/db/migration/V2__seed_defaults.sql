-- V2: Default Challenge Categories and Achievement Definitions

INSERT INTO challenge_categories (name, icon, color) VALUES
('Fitness', 'Dumbbell', '#10b981'),
('Health', 'HeartPulse', '#ef4444'),
('Learning', 'GraduationCap', '#3b82f6'),
('Coding', 'Code2', '#6366f1'),
('Career', 'Briefcase', '#8b5cf6'),
('Reading', 'BookOpen', '#f59e0b'),
('Productivity', 'Zap', '#06b6d4'),
('Personal Development', 'Sparkles', '#ec4899'),
('Finance', 'Wallet', '#14b8a6'),
('Custom', 'Target', '#64748b');

INSERT INTO achievement_definitions (code, title, description, icon, badge_color, requirement_type, requirement_value) VALUES
('FIRST_STEP', 'First Step', 'Complete your very first task in any challenge.', 'Footprints', '#3b82f6', 'TASKS_COMPLETED', 1),
('WARRIOR_7', '7-Day Warrior', 'Maintain a 7-day consecutive active streak.', 'Flame', '#f59e0b', 'STREAK_DAYS', 7),
('FIGHTER_15', '15-Day Fighter', 'Maintain a 15-day consecutive active streak.', 'Shield', '#8b5cf6', 'STREAK_DAYS', 15),
('CHAMPION_30', '30-Day Champion', 'Achieve 30 days of consistent progress.', 'Trophy', '#10b981', 'ACTIVE_DAYS', 30),
('HALFWAY_HERO', 'Halfway Hero', 'Reach Day 45 of a 90-day challenge.', 'Star', '#06b6d4', 'ACTIVE_DAYS', 45),
('MASTER_60', '60-Day Master', 'Reach Day 60 of consistent discipline.', 'Crown', '#ec4899', 'ACTIVE_DAYS', 60),
('LEGEND_90', '90-Day Legend', 'Successfully complete a full 90-day challenge.', 'Award', '#6366f1', 'CHALLENGES_COMPLETED', 1);
