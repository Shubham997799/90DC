package com.ninetydays.entity;

import javax.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "user_wellness_preferences")
public class UserWellnessPreferences {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(name = "dietary_preference", nullable = false, length = 30)
    private String dietaryPreference = "VEGETARIAN";

    @Column(name = "regional_cuisine", nullable = false, length = 60)
    private String regionalCuisine = "Pan-Indian";

    @Column(length = 255)
    private String allergies;

    @Column(name = "daily_step_goal", nullable = false)
    private Integer dailyStepGoal = 7500;

    @Column(name = "daily_water_goal_ml", nullable = false)
    private Integer dailyWaterGoalMl = 2500;

    @Column(name = "difficulty_level", nullable = false, length = 20)
    private String difficultyLevel = "BEGINNER";

    @Column(name = "wellness_goals", length = 255)
    private String wellnessGoals;

    @Column(name = "consent_given", nullable = false)
    private Boolean consentGiven = true;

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
    public String getDietaryPreference() { return dietaryPreference; }
    public void setDietaryPreference(String dietaryPreference) { this.dietaryPreference = dietaryPreference; }
    public String getRegionalCuisine() { return regionalCuisine; }
    public void setRegionalCuisine(String regionalCuisine) { this.regionalCuisine = regionalCuisine; }
    public String getAllergies() { return allergies; }
    public void setAllergies(String allergies) { this.allergies = allergies; }
    public Integer getDailyStepGoal() { return dailyStepGoal; }
    public void setDailyStepGoal(Integer dailyStepGoal) { this.dailyStepGoal = dailyStepGoal; }
    public Integer getDailyWaterGoalMl() { return dailyWaterGoalMl; }
    public void setDailyWaterGoalMl(Integer dailyWaterGoalMl) { this.dailyWaterGoalMl = dailyWaterGoalMl; }
    public String getDifficultyLevel() { return difficultyLevel; }
    public void setDifficultyLevel(String difficultyLevel) { this.difficultyLevel = difficultyLevel; }
    public String getWellnessGoals() { return wellnessGoals; }
    public void setWellnessGoals(String wellnessGoals) { this.wellnessGoals = wellnessGoals; }
    public Boolean getConsentGiven() { return consentGiven; }
    public void setConsentGiven(Boolean consentGiven) { this.consentGiven = consentGiven; }
}
