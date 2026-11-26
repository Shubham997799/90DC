package com.ninetydays.dto;

import java.time.LocalDate;
import java.util.List;

public class CalendarDtos {

    public static class CalendarDaySummary {
        private Integer dayNumber;
        private LocalDate calendarDate;
        private String status; // GREEN, YELLOW, RED, GREY, BLUE
        private Boolean isRestDay;
        private Integer completedCount;
        private Integer totalCount;
        private Double completionPercentage;
        private String notes;
        private String mood;

        public Integer getDayNumber() { return dayNumber; }
        public void setDayNumber(Integer dayNumber) { this.dayNumber = dayNumber; }
        public LocalDate getCalendarDate() { return calendarDate; }
        public void setCalendarDate(LocalDate calendarDate) { this.calendarDate = calendarDate; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public Boolean getIsRestDay() { return isRestDay; }
        public void setIsRestDay(Boolean isRestDay) { this.isRestDay = isRestDay; }
        public Integer getCompletedCount() { return completedCount; }
        public void setCompletedCount(Integer completedCount) { this.completedCount = completedCount; }
        public Integer getTotalCount() { return totalCount; }
        public void setTotalCount(Integer totalCount) { this.totalCount = totalCount; }
        public Double getCompletionPercentage() { return completionPercentage; }
        public void setCompletionPercentage(Double completionPercentage) { this.completionPercentage = completionPercentage; }
        public String getNotes() { return notes; }
        public void setNotes(String notes) { this.notes = notes; }
        public String getMood() { return mood; }
        public void setMood(String mood) { this.mood = mood; }
    }

    public static class CalendarDayDetail {
        private Integer dayNumber;
        private LocalDate calendarDate;
        private String status;
        private Boolean isRestDay;
        private Double completionPercentage;
        private String notes;
        private String mood;
        private List<TaskDtos.TaskResponse> tasks;

        public Integer getDayNumber() { return dayNumber; }
        public void setDayNumber(Integer dayNumber) { this.dayNumber = dayNumber; }
        public LocalDate getCalendarDate() { return calendarDate; }
        public void setCalendarDate(LocalDate calendarDate) { this.calendarDate = calendarDate; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public Boolean getIsRestDay() { return isRestDay; }
        public void setIsRestDay(Boolean isRestDay) { this.isRestDay = isRestDay; }
        public Double getCompletionPercentage() { return completionPercentage; }
        public void setCompletionPercentage(Double completionPercentage) { this.completionPercentage = completionPercentage; }
        public String getNotes() { return notes; }
        public void setNotes(String notes) { this.notes = notes; }
        public String getMood() { return mood; }
        public void setMood(String mood) { this.mood = mood; }
        public List<TaskDtos.TaskResponse> getTasks() { return tasks; }
        public void setTasks(List<TaskDtos.TaskResponse> tasks) { this.tasks = tasks; }
    }

    public static class UpdateDayRequest {
        private Boolean isRestDay;
        private String notes;
        private String mood;

        public Boolean getIsRestDay() { return isRestDay; }
        public void setIsRestDay(Boolean isRestDay) { this.isRestDay = isRestDay; }
        public String getNotes() { return notes; }
        public void setNotes(String notes) { this.notes = notes; }
        public String getMood() { return mood; }
        public void setMood(String mood) { this.mood = mood; }
    }
}
