package com.ninetydays.entity;

import javax.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "challenge_templates")
public class ChallengeTemplate {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 160)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "category_id", nullable = false)
    private ChallengeCategory category;

    @Column(name = "duration_days", nullable = false)
    private Integer durationDays = 90;

    @Column(name = "daily_target", nullable = false)
    private Integer dailyTarget = 3;

    @Column(nullable = false, length = 50)
    private String icon = "Target";

    @Column(nullable = false, length = 20)
    private String difficulty = "BEGINNER";

    @Column(name = "schedule_hint", length = 120)
    private String scheduleHint;

    @Column(name = "equipment_needed", length = 160)
    private String equipmentNeeded;

    @Column(name = "safety_guidance", length = 400)
    private String safetyGuidance;

    @Column(name = "xp_reward", nullable = false)
    private Integer xpReward = 300;

    @Column(name = "is_published", nullable = false)
    private Boolean isPublished = true;

    @Column(name = "tasks_json", nullable = false, columnDefinition = "TEXT")
    private String tasksJson;

    @Column(name = "is_premium", nullable = false)
    private Boolean isPremium = false;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        if (this.isPublished == null) this.isPublished = true;
        if (this.difficulty == null) this.difficulty = "BEGINNER";
        if (this.xpReward == null) this.xpReward = 300;
    }

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public ChallengeCategory getCategory() { return category; }
    public void setCategory(ChallengeCategory category) { this.category = category; }
    public Integer getDurationDays() { return durationDays; }
    public void setDurationDays(Integer durationDays) { this.durationDays = durationDays; }
    public Integer getDailyTarget() { return dailyTarget; }
    public void setDailyTarget(Integer dailyTarget) { this.dailyTarget = dailyTarget; }
    public String getIcon() { return icon; }
    public void setIcon(String icon) { this.icon = icon; }
    public String getDifficulty() { return difficulty; }
    public void setDifficulty(String difficulty) { this.difficulty = difficulty; }
    public String getScheduleHint() { return scheduleHint; }
    public void setScheduleHint(String scheduleHint) { this.scheduleHint = scheduleHint; }
    public String getEquipmentNeeded() { return equipmentNeeded; }
    public void setEquipmentNeeded(String equipmentNeeded) { this.equipmentNeeded = equipmentNeeded; }
    public String getSafetyGuidance() { return safetyGuidance; }
    public void setSafetyGuidance(String safetyGuidance) { this.safetyGuidance = safetyGuidance; }
    public Integer getXpReward() { return xpReward; }
    public void setXpReward(Integer xpReward) { this.xpReward = xpReward; }
    public Boolean getIsPublished() { return isPublished; }
    public void setIsPublished(Boolean isPublished) { this.isPublished = isPublished; }
    public String getTasksJson() { return tasksJson; }
    public void setTasksJson(String tasksJson) { this.tasksJson = tasksJson; }
    public Boolean getIsPremium() { return isPremium; }
    public void setIsPremium(Boolean isPremium) { this.isPremium = isPremium; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
