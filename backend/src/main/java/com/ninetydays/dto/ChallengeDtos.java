package com.ninetydays.dto;

import javax.validation.constraints.Min;
import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;
import java.time.LocalDate;

public class ChallengeDtos {

    public static class ChallengeRequest {
        @NotBlank(message = "Challenge name is required")
        private String name;
        private String description;
        @NotNull(message = "Category is required")
        private Long categoryId;
        @NotNull(message = "Start date is required")
        private LocalDate startDate;
        @Min(value = 1, message = "Duration must be at least 1 day")
        private Integer durationDays = 90;
        private String icon = "Target";
        private String personalGoal;
        @Min(value = 1, message = "Daily target must be at least 1")
        private Integer dailyTarget = 1;

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public Long getCategoryId() { return categoryId; }
        public void setCategoryId(Long categoryId) { this.categoryId = categoryId; }
        public LocalDate getStartDate() { return startDate; }
        public void setStartDate(LocalDate startDate) { this.startDate = startDate; }
        public Integer getDurationDays() { return durationDays; }
        public void setDurationDays(Integer durationDays) { this.durationDays = durationDays; }
        public String getIcon() { return icon; }
        public void setIcon(String icon) { this.icon = icon; }
        public String getPersonalGoal() { return personalGoal; }
        public void setPersonalGoal(String personalGoal) { this.personalGoal = personalGoal; }
        public Integer getDailyTarget() { return dailyTarget; }
        public void setDailyTarget(Integer dailyTarget) { this.dailyTarget = dailyTarget; }
    }

    public static class ChallengeResponse {
        private Long id;
        private String name;
        private String description;
        private Long categoryId;
        private String categoryName;
        private String categoryColor;
        private String icon;
        private String personalGoal;
        private Integer dailyTarget;
        private LocalDate startDate;
        private LocalDate endDate;
        private Integer durationDays;
        private String status;
        private Integer currentDay;
        private Integer completedDays;
        private Integer remainingDays;
        private Long totalTasks;
        private Long completedTasksCount;
        private Double progressPercentage;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public Long getCategoryId() { return categoryId; }
        public void setCategoryId(Long categoryId) { this.categoryId = categoryId; }
        public String getCategoryName() { return categoryName; }
        public void setCategoryName(String categoryName) { this.categoryName = categoryName; }
        public String getCategoryColor() { return categoryColor; }
        public void setCategoryColor(String categoryColor) { this.categoryColor = categoryColor; }
        public String getIcon() { return icon; }
        public void setIcon(String icon) { this.icon = icon; }
        public String getPersonalGoal() { return personalGoal; }
        public void setPersonalGoal(String personalGoal) { this.personalGoal = personalGoal; }
        public Integer getDailyTarget() { return dailyTarget; }
        public void setDailyTarget(Integer dailyTarget) { this.dailyTarget = dailyTarget; }
        public LocalDate getStartDate() { return startDate; }
        public void setStartDate(LocalDate startDate) { this.startDate = startDate; }
        public LocalDate getEndDate() { return endDate; }
        public void setEndDate(LocalDate endDate) { this.endDate = endDate; }
        public Integer getDurationDays() { return durationDays; }
        public void setDurationDays(Integer durationDays) { this.durationDays = durationDays; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public Integer getCurrentDay() { return currentDay; }
        public void setCurrentDay(Integer currentDay) { this.currentDay = currentDay; }
        public Integer getCompletedDays() { return completedDays; }
        public void setCompletedDays(Integer completedDays) { this.completedDays = completedDays; }
        public Integer getRemainingDays() { return remainingDays; }
        public void setRemainingDays(Integer remainingDays) { this.remainingDays = remainingDays; }
        public Long getTotalTasks() { return totalTasks; }
        public void setTotalTasks(Long totalTasks) { this.totalTasks = totalTasks; }
        public Long getCompletedTasksCount() { return completedTasksCount; }
        public void setCompletedTasksCount(Long completedTasksCount) { this.completedTasksCount = completedTasksCount; }
        public Double getProgressPercentage() { return progressPercentage; }
        public void setProgressPercentage(Double progressPercentage) { this.progressPercentage = progressPercentage; }
    }
}
