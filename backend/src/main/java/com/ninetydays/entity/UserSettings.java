package com.ninetydays.entity;

import javax.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "user_settings")
public class UserSettings {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(name = "daily_reminder_enabled", nullable = false)
    private Boolean dailyReminderEnabled = true;

    @Column(name = "daily_reminder_time", nullable = false, length = 20)
    private String dailyReminderTime = "08:00";

    @Column(name = "incomplete_task_alerts", nullable = false)
    private Boolean incompleteTaskAlerts = true;

    @Column(name = "milestone_alerts", nullable = false)
    private Boolean milestoneAlerts = true;

    @Column(name = "streak_alerts", nullable = false)
    private Boolean streakAlerts = true;

    @Column(name = "achievement_alerts", nullable = false)
    private Boolean achievementAlerts = true;

    @Column(name = "min_tasks_for_streak", nullable = false)
    private Integer minTasksForStreak = 1;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    @PreUpdate
    protected void onSave() {
        this.updatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public Boolean getDailyReminderEnabled() { return dailyReminderEnabled; }
    public void setDailyReminderEnabled(Boolean dailyReminderEnabled) { this.dailyReminderEnabled = dailyReminderEnabled; }
    public String getDailyReminderTime() { return dailyReminderTime; }
    public void setDailyReminderTime(String dailyReminderTime) { this.dailyReminderTime = dailyReminderTime; }
    public Boolean getIncompleteTaskAlerts() { return incompleteTaskAlerts; }
    public void setIncompleteTaskAlerts(Boolean incompleteTaskAlerts) { this.incompleteTaskAlerts = incompleteTaskAlerts; }
    public Boolean getMilestoneAlerts() { return milestoneAlerts; }
    public void setMilestoneAlerts(Boolean milestoneAlerts) { this.milestoneAlerts = milestoneAlerts; }
    public Boolean getStreakAlerts() { return streakAlerts; }
    public void setStreakAlerts(Boolean streakAlerts) { this.streakAlerts = streakAlerts; }
    public Boolean getAchievementAlerts() { return achievementAlerts; }
    public void setAchievementAlerts(Boolean achievementAlerts) { this.achievementAlerts = achievementAlerts; }
    public Integer getMinTasksForStreak() { return minTasksForStreak; }
    public void setMinTasksForStreak(Integer minTasksForStreak) { this.minTasksForStreak = minTasksForStreak; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
}
