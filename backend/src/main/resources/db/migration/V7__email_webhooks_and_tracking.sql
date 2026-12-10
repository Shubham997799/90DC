-- V7: Email Delivery Tracking Columns & Idempotent Provider Webhook Events

ALTER TABLE email_delivery_logs
    ADD COLUMN event_id VARCHAR(64) NULL AFTER id,
    ADD COLUMN recipient_masked VARCHAR(160) NULL AFTER recipient_email,
    ADD COLUMN retry_count INT NOT NULL DEFAULT 0 AFTER error_message,
    ADD COLUMN updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP AFTER created_at;

CREATE INDEX idx_edl_msg_id ON email_delivery_logs (provider_message_id);

CREATE TABLE email_webhook_events (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    svix_id VARCHAR(120) NOT NULL UNIQUE,
    event_type VARCHAR(60) NOT NULL,
    provider_message_id VARCHAR(120) NULL,
    payload_summary VARCHAR(400) NULL,
    processed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_ewe_msg_id (provider_message_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
