package com.ninetydays.dto;

import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class TaskDtos {

    public static class TaskRequest {
        @NotNull(message = "Challenge is required")
        private Long challengeId;

        @NotBlank(message = "Task title is required")
        private String title;

        private String description;
        private String category;
        private String priority = "MEDIUM";
        private LocalDate scheduledDate;
        private String scheduledTime;
        private String reminderTime;
        private Boolean isRecurring = true;
        private String recurrenceType = "DAILY";
        private String recurrenceDays;

        public Long getChallengeId() { return challengeId; }
        public void setChallengeId(Long challengeId) { this.challengeId = challengeId; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public String getCategory() { return category; }
        public void setCategory(String category) { this.category = category; }
        public String getPriority() { return priority; }
        public void setPriority(String priority) { this.priority = priority; }
        public LocalDate getScheduledDate() { return scheduledDate; }
        public void setScheduledDate(LocalDate scheduledDate) { this.scheduledDate = scheduledDate; }
        public String getScheduledTime() { return scheduledTime; }
        public void setScheduledTime(String scheduledTime) { this.scheduledTime = scheduledTime; }
        public String getReminderTime() { return reminderTime; }
        public void setReminderTime(String reminderTime) { this.reminderTime = reminderTime; }
        public Boolean getIsRecurring() { return isRecurring; }
        public void setIsRecurring(Boolean isRecurring) { this.isRecurring = isRecurring; }
        public String getRecurrenceType() { return recurrenceType; }
        public void setRecurrenceType(String recurrenceType) { this.recurrenceType = recurrenceType; }
        public String getRecurrenceDays() { return recurrenceDays; }
        public void setRecurrenceDays(String recurrenceDays) { this.recurrenceDays = recurrenceDays; }
    }

    public static class TaskResponse {
        private Long id;
        private Long challengeId;
        private String challengeName;
        private String title;
        private String description;
        private String category;
        private String priority;
        private LocalDate scheduledDate;
        private String scheduledTime;
        private String reminderTime;
        private Boolean isRecurring;
        private String recurrenceType;
        private String recurrenceDays;
        private String status;
        private LocalDateTime completedAt;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getChallengeId() { return challengeId; }
        public void setChallengeId(Long challengeId) { this.challengeId = challengeId; }
        public String getChallengeName() { return challengeName; }
        public void setChallengeName(String challengeName) { this.challengeName = challengeName; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public String getCategory() { return category; }
        public void setCategory(String category) { this.category = category; }
        public String getPriority() { return priority; }
        public void setPriority(String priority) { this.priority = priority; }
        public LocalDate getScheduledDate() { return scheduledDate; }
        public void setScheduledDate(LocalDate scheduledDate) { this.scheduledDate = scheduledDate; }
        public String getScheduledTime() { return scheduledTime; }
        public void setScheduledTime(String scheduledTime) { this.scheduledTime = scheduledTime; }
        public String getReminderTime() { return reminderTime; }
        public void setReminderTime(String reminderTime) { this.reminderTime = reminderTime; }
        public Boolean getIsRecurring() { return isRecurring; }
        public void setIsRecurring(Boolean isRecurring) { this.isRecurring = isRecurring; }
        public String getRecurrenceType() { return recurrenceType; }
        public void setRecurrenceType(String recurrenceType) { this.recurrenceType = recurrenceType; }
        public String getRecurrenceDays() { return recurrenceDays; }
        public void setRecurrenceDays(String recurrenceDays) { this.recurrenceDays = recurrenceDays; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public LocalDateTime getCompletedAt() { return completedAt; }
        public void setCompletedAt(LocalDateTime completedAt) { this.completedAt = completedAt; }
    }
}
