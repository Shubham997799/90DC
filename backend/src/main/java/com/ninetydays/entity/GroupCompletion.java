package com.ninetydays.entity;

import javax.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "group_completions", uniqueConstraints = {
    @UniqueConstraint(name = "uk_gc_user_date", columnNames = {"group_challenge_id", "user_id", "completion_date"})
})
public class GroupCompletion {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "group_challenge_id", nullable = false)
    private GroupChallenge groupChallenge;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "completion_date", nullable = false)
    private LocalDate completionDate;

    @Column(name = "tasks_completed", nullable = false)
    private Integer tasksCompleted = 0;

    @Column(name = "target_tasks", nullable = false)
    private Integer targetTasks = 1;

    @Column(name = "is_rest_day", nullable = false)
    private Boolean isRestDay = false;

    @Column(name = "score_points", nullable = false)
    private Double scorePoints = 0.0;

    @Column(length = 300)
    private String note;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public GroupChallenge getGroupChallenge() { return groupChallenge; }
    public void setGroupChallenge(GroupChallenge groupChallenge) { this.groupChallenge = groupChallenge; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public LocalDate getCompletionDate() { return completionDate; }
    public void setCompletionDate(LocalDate completionDate) { this.completionDate = completionDate; }
    public Integer getTasksCompleted() { return tasksCompleted; }
    public void setTasksCompleted(Integer tasksCompleted) { this.tasksCompleted = tasksCompleted; }
    public Integer getTargetTasks() { return targetTasks; }
    public void setTargetTasks(Integer targetTasks) { this.targetTasks = targetTasks; }
    public Boolean getIsRestDay() { return isRestDay; }
    public void setIsRestDay(Boolean isRestDay) { this.isRestDay = isRestDay; }
    public Double getScorePoints() { return scorePoints; }
    public void setScorePoints(Double scorePoints) { this.scorePoints = scorePoints; }
    public String getNote() { return note; }
    public void setNote(String note) { this.note = note; }
}
