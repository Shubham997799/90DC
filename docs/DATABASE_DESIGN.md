# Database Design — 90DC

## Migration Policy
- **Applied Migrations (Immutable):**
  - `V1__init_schema.sql`: 12 core tables (`users`, `challenge_categories`, `challenges`, `challenge_tasks`, `task_completions`, `challenge_days`, `daily_journals`, `achievement_definitions`, `user_achievements`, `notifications`, `user_settings`, `activity_logs`).
  - `V2__seed_defaults.sql`: 10 challenge categories, 7 achievement definitions.
- **Forward Migrations:**
  - `V3__platform_expansion.sql`:
    - `users` extensions: `username` (unique), `role` (`USER`, `SUPER_ADMIN`, `ADMIN`, `SUPPORT`, `ANALYST`), `email_verified`, `mfa_enabled`, `mfa_secret`, `xp_points`, `level_num`, `onboarding_completed`, `plan_tier` (`FREE`, `PRO`, `TEAM`), `is_suspended`, `last_active_at`.
    - `refresh_tokens`: rotating refresh tokens (`token_hash`, `user_id`, `expires_at`, `revoked_at`).
    - `challenge_templates`: curated reusable 90-day templates (`id`, `title`, `description`, `category_id`, `duration_days`, `daily_target`, `tasks_json`, `is_premium`).
    - `friendships`: (`id`, `requester_id`, `addressee_id`, `status`: `PENDING`/`ACCEPTED`/`BLOCKED`, `created_at`).
    - `challenge_groups`: (`id`, `name`, `description`, `owner_id`, `invite_code`, `max_participants`, `visibility`, `created_at`).
    - `group_memberships`: (`id`, `group_id`, `user_id`, `role`: `OWNER`/`MODERATOR`/`MEMBER`, `joined_at`).
    - `group_challenges`: (`id`, `group_id`, `category_id`, `name`, `objective`, `start_date`, `end_date`, `duration_days`, `daily_target`, `scoring_method`, `status`).
    - `group_completions`: (`id`, `group_challenge_id`, `user_id`, `completion_date`, `tasks_completed`, `target_tasks`, `is_rest_day`, `score_points`, unique `(group_challenge_id, user_id, completion_date)`).
    - `group_messages` & `group_reactions`: social encouragement & progress reactions.
    - `moderation_reports`: user/group reports for Admin review.
    - `admin_audit_logs`: immutable audit trail for privileged admin actions.
    - `global_configs`: key-value platform configuration.
    - `outbox_events`: durable event queue for async notifications/milestones.
    - Composite indexes for TiDB/MySQL query optimization (`idx_completions_user_status_date`, `idx_activity_user_type_date`, `idx_users_role_created`).
