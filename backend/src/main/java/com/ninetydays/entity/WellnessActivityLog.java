package com.ninetydays.entity;

import javax.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "wellness_activity_logs", uniqueConstraints = {
    @UniqueConstraint(name = "uk_wal_user_date", columnNames = {"user_id", "log_date"})
})
public class WellnessActivityLog {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "log_date", nullable = false)
    private LocalDate logDate;

    @Column(nullable = false)
    private Integer steps = 0;

    @Column(name = "distance_km", nullable = false)
    private Double distanceKm = 0.0;

    @Column(name = "active_minutes", nullable = false)
    private Integer activeMinutes = 0;

    @Column(name = "workout_type", length = 60)
    private String workoutType;

    @Column(name = "workout_duration_minutes", nullable = false)
    private Integer workoutDurationMinutes = 0;

    @Column(name = "meditation_minutes", nullable = false)
    private Integer meditationMinutes = 0;

    @Column(name = "stretching_minutes", nullable = false)
    private Integer stretchingMinutes = 0;

    @Column(name = "source_type", nullable = false, length = 30)
    private String sourceType = "MANUAL";

    @Column(length = 300)
    private String notes;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        this.createdAt = now;
        this.updatedAt = now;
        if (this.sourceType == null) this.sourceType = "MANUAL";
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public LocalDate getLogDate() { return logDate; }
    public void setLogDate(LocalDate logDate) { this.logDate = logDate; }
    public Integer getSteps() { return steps; }
    public void setSteps(Integer steps) { this.steps = steps; }
    public Double getDistanceKm() { return distanceKm; }
    public void setDistanceKm(Double distanceKm) { this.distanceKm = distanceKm; }
    public Integer getActiveMinutes() { return activeMinutes; }
    public void setActiveMinutes(Integer activeMinutes) { this.activeMinutes = activeMinutes; }
    public String getWorkoutType() { return workoutType; }
    public void setWorkoutType(String workoutType) { this.workoutType = workoutType; }
    public Integer getWorkoutDurationMinutes() { return workoutDurationMinutes; }
    public void setWorkoutDurationMinutes(Integer workoutDurationMinutes) { this.workoutDurationMinutes = workoutDurationMinutes; }
    public Integer getMeditationMinutes() { return meditationMinutes; }
    public void setMeditationMinutes(Integer meditationMinutes) { this.meditationMinutes = meditationMinutes; }
    public Integer getStretchingMinutes() { return stretchingMinutes; }
    public void setStretchingMinutes(Integer stretchingMinutes) { this.stretchingMinutes = stretchingMinutes; }
    public String getSourceType() { return sourceType; }
    public void setSourceType(String sourceType) { this.sourceType = sourceType; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
