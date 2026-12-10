package com.ninetydays.entity;

import javax.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "group_challenges")
public class GroupChallenge {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "group_id", nullable = false)
    private ChallengeGroup group;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "category_id", nullable = false)
    private ChallengeCategory category;

    @Column(nullable = false, length = 160)
    private String name;

    @Column(length = 255)
    private String objective;

    @Column(name = "start_date", nullable = false)
    private LocalDate startDate;

    @Column(name = "duration_days", nullable = false)
    private Integer durationDays = 90;

    @Column(name = "end_date", nullable = false)
    private LocalDate endDate;

    @Column(name = "daily_target", nullable = false)
    private Integer dailyTarget = 2;

    @Column(name = "weekly_goal", nullable = false)
    private Integer weeklyGoal = 5;

    @Column(name = "rest_days", length = 50)
    private String restDays = "SUN";

    @Column(name = "scoring_method", nullable = false, length = 30)
    private String scoringMethod = "NORMALIZED_RATE";

    @Column(nullable = false, length = 20)
    private String status = "ACTIVE";

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        if (this.startDate != null && this.endDate == null) {
            this.endDate = this.startDate.plusDays((this.durationDays != null ? this.durationDays : 90) - 1L);
        }
    }

    public Long getId() { return id; }
    public ChallengeGroup getGroup() { return group; }
    public void setGroup(ChallengeGroup group) { this.group = group; }
    public ChallengeCategory getCategory() { return category; }
    public void setCategory(ChallengeCategory category) { this.category = category; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getObjective() { return objective; }
    public void setObjective(String objective) { this.objective = objective; }
    public LocalDate getStartDate() { return startDate; }
    public void setStartDate(LocalDate startDate) { this.startDate = startDate; }
    public Integer getDurationDays() { return durationDays; }
    public void setDurationDays(Integer durationDays) { this.durationDays = durationDays; }
    public LocalDate getEndDate() { return endDate; }
    public void setEndDate(LocalDate endDate) { this.endDate = endDate; }
    public Integer getDailyTarget() { return dailyTarget; }
    public void setDailyTarget(Integer dailyTarget) { this.dailyTarget = dailyTarget; }
    public Integer getWeeklyGoal() { return weeklyGoal; }
    public void setWeeklyGoal(Integer weeklyGoal) { this.weeklyGoal = weeklyGoal; }
    public String getRestDays() { return restDays; }
    public void setRestDays(String restDays) { this.restDays = restDays; }
    public String getScoringMethod() { return scoringMethod; }
    public void setScoringMethod(String scoringMethod) { this.scoringMethod = scoringMethod; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
