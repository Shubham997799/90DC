-- V4: Product Analytics Events, Badge Publishing & Telemetry

ALTER TABLE achievement_definitions
    ADD COLUMN is_published TINYINT(1) NOT NULL DEFAULT 1 AFTER requirement_value,
    ADD COLUMN created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP AFTER is_published;

CREATE TABLE product_events (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT,
    event_name VARCHAR(60) NOT NULL,
    event_source VARCHAR(40) NOT NULL DEFAULT 'WEB',
    metadata_json VARCHAR(1000),
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_pe_name_created (event_name, created_at),
    INDEX idx_pe_user_created (user_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
