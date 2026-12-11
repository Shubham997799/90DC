-- V3: 90DC 2027 Platform Expansion (Admin RBAC, Social/Groups, Templates, XP, Security, Outbox, Indexes)

ALTER TABLE users
    ADD COLUMN username VARCHAR(60) AFTER full_name,
    ADD COLUMN role VARCHAR(30) NOT NULL DEFAULT 'USER' AFTER theme_preference,
    ADD COLUMN email_verified TINYINT(1) NOT NULL DEFAULT 1 AFTER role,
    ADD COLUMN mfa_enabled TINYINT(1) NOT NULL DEFAULT 0 AFTER email_verified,
    ADD COLUMN mfa_secret VARCHAR(120) AFTER mfa_enabled,
    ADD COLUMN xp_points INT NOT NULL DEFAULT 0 AFTER mfa_secret,
    ADD COLUMN level_num INT NOT NULL DEFAULT 1 AFTER xp_points,
    ADD COLUMN onboarding_completed TINYINT(1) NOT NULL DEFAULT 0 AFTER level_num,
    ADD COLUMN plan_tier VARCHAR(20) NOT NULL DEFAULT 'FREE' AFTER onboarding_completed,
    ADD COLUMN is_suspended TINYINT(1) NOT NULL DEFAULT 0 AFTER plan_tier,
    ADD COLUMN last_active_at DATETIME AFTER is_suspended;

CREATE UNIQUE INDEX uk_users_username ON users (username);
CREATE INDEX idx_users_role_created ON users (role, created_at);
CREATE INDEX idx_users_last_active ON users (last_active_at);
CREATE INDEX idx_completions_user_status_date ON task_completions (user_id, status, scheduled_date);
CREATE INDEX idx_activity_user_type_created ON activity_logs (user_id, activity_type, created_at);

CREATE TABLE refresh_tokens (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    token_hash VARCHAR(128) NOT NULL UNIQUE,
    expires_at DATETIME NOT NULL,
    revoked_at DATETIME,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_rt_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_rt_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE challenge_templates (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(160) NOT NULL,
    description TEXT,
    category_id BIGINT NOT NULL,
    duration_days INT NOT NULL DEFAULT 90,
    daily_target INT NOT NULL DEFAULT 3,
    icon VARCHAR(50) NOT NULL DEFAULT 'Target',
    tasks_json TEXT NOT NULL,
    is_premium TINYINT(1) NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_tpl_category FOREIGN KEY (category_id) REFERENCES challenge_categories(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE friendships (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    requester_id BIGINT NOT NULL,
    addressee_id BIGINT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_friend_req FOREIGN KEY (requester_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_friend_addr FOREIGN KEY (addressee_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY uk_friendship_pair (requester_id, addressee_id),
    INDEX idx_friend_addr_status (addressee_id, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE challenge_groups (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(140) NOT NULL,
    description TEXT,
    owner_id BIGINT NOT NULL,
    invite_code VARCHAR(32) NOT NULL UNIQUE,
    max_participants INT NOT NULL DEFAULT 20,
    visibility VARCHAR(20) NOT NULL DEFAULT 'PRIVATE',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_group_owner FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE group_memberships (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    group_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'MEMBER',
    joined_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_gm_group FOREIGN KEY (group_id) REFERENCES challenge_groups(id) ON DELETE CASCADE,
    CONSTRAINT fk_gm_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY uk_group_member (group_id, user_id),
    INDEX idx_gm_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE group_challenges (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    group_id BIGINT NOT NULL,
    category_id BIGINT NOT NULL,
    name VARCHAR(160) NOT NULL,
    objective VARCHAR(255),
    start_date DATE NOT NULL,
    duration_days INT NOT NULL DEFAULT 90,
    end_date DATE NOT NULL,
    daily_target INT NOT NULL DEFAULT 2,
    weekly_goal INT NOT NULL DEFAULT 5,
    rest_days VARCHAR(50) DEFAULT 'SUN',
    scoring_method VARCHAR(30) NOT NULL DEFAULT 'NORMALIZED_RATE',
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_gc_group FOREIGN KEY (group_id) REFERENCES challenge_groups(id) ON DELETE CASCADE,
    CONSTRAINT fk_gc_cat FOREIGN KEY (category_id) REFERENCES challenge_categories(id),
    INDEX idx_gc_group_status (group_id, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE group_completions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    group_challenge_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    completion_date DATE NOT NULL,
    tasks_completed INT NOT NULL DEFAULT 0,
    target_tasks INT NOT NULL DEFAULT 1,
    is_rest_day TINYINT(1) NOT NULL DEFAULT 0,
    score_points DOUBLE NOT NULL DEFAULT 0,
    note VARCHAR(300),
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_gcomp_gc FOREIGN KEY (group_challenge_id) REFERENCES group_challenges(id) ON DELETE CASCADE,
    CONSTRAINT fk_gcomp_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY uk_gc_user_date (group_challenge_id, user_id, completion_date),
    INDEX idx_gcomp_gc_date (group_challenge_id, completion_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE group_messages (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    group_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    content VARCHAR(500) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_gmsg_group FOREIGN KEY (group_id) REFERENCES challenge_groups(id) ON DELETE CASCADE,
    CONSTRAINT fk_gmsg_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_gmsg_group_created (group_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE group_reactions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    group_completion_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    emoji VARCHAR(16) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_greact_comp FOREIGN KEY (group_completion_id) REFERENCES group_completions(id) ON DELETE CASCADE,
    CONSTRAINT fk_greact_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY uk_greact_user (group_completion_id, user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE moderation_reports (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    reporter_id BIGINT NOT NULL,
    reported_user_id BIGINT,
    group_id BIGINT,
    reason VARCHAR(160) NOT NULL,
    details TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'OPEN',
    resolved_by BIGINT,
    resolution_note VARCHAR(300),
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_rep_reporter FOREIGN KEY (reporter_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_rep_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE admin_audit_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    admin_id BIGINT NOT NULL,
    admin_email VARCHAR(160) NOT NULL,
    action VARCHAR(80) NOT NULL,
    target_type VARCHAR(60),
    target_id VARCHAR(60),
    details TEXT,
    ip_address VARCHAR(60),
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_audit_admin_created (admin_id, created_at),
    INDEX idx_audit_action (action)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE global_configs (
    config_key VARCHAR(80) PRIMARY KEY,
    config_value VARCHAR(500) NOT NULL,
    description VARCHAR(255),
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE outbox_events (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    event_type VARCHAR(60) NOT NULL,
    aggregate_id BIGINT,
    payload TEXT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    retry_count INT NOT NULL DEFAULT 0,
    next_attempt_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    last_error VARCHAR(500),
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_outbox_status_next (status, next_attempt_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO global_configs (config_key, config_value, description) VALUES
('DEFAULT_CHALLENGE_DURATION', '90', 'Default duration in days for new challenges'),
('MAX_GROUP_PARTICIPANTS', '20', 'Maximum participants allowed in a private challenge group'),
('ENABLE_PUBLIC_REGISTRATION', 'true', 'Allow new customer self-registration'),
('MAINTENANCE_MODE', 'false', 'Enable read-only maintenance banner');

INSERT INTO challenge_templates (title, description, category_id, duration_days, daily_target, icon, tasks_json, is_premium)
SELECT 'Become a Better Developer – 90 Days', 'Master system design, algorithms, SQL, and clean architecture.', id, 90, 4, 'Code2',
'["Code for 2 hours","Solve one algorithmic problem","Practice SQL optimization","Read technical documentation"]', 0
FROM challenge_categories WHERE name = 'Coding' LIMIT 1;

INSERT INTO challenge_templates (title, description, category_id, duration_days, daily_target, icon, tasks_json, is_premium)
SELECT '90-Day Athletic Conditioning', 'Build strength, cardiovascular endurance, mobility, and hydration discipline.', id, 90, 3, 'Dumbbell',
'["45-minute strength or cardio session","15-minute mobility & stretching","Drink 3L water & log nutrition"]', 0
FROM challenge_categories WHERE name = 'Fitness' LIMIT 1;

INSERT INTO challenge_templates (title, description, category_id, duration_days, daily_target, icon, tasks_json, is_premium)
SELECT 'Deep Focus & Reading Protocol', 'Eliminate distractions and read 30+ pages daily for 90 days.', id, 90, 3, 'BookOpen',
'["Read 30 pages non-fiction","90-minute distraction-free deep work","Evening 5-minute journal review"]', 0
FROM challenge_categories WHERE name = 'Reading' LIMIT 1;

INSERT INTO challenge_templates (title, description, category_id, duration_days, daily_target, icon, tasks_json, is_premium)
SELECT 'Executive Career Acceleration', 'Daily networking, portfolio shipping, and leadership skill building.', id, 90, 3, 'Briefcase',
'["Outreach to 1 industry peer","Work 1 hour on flagship project","Document key learning"]', 1
FROM challenge_categories WHERE name = 'Career' LIMIT 1;
