package com.ninetydays.dto;

import java.time.LocalDateTime;
import java.util.List;

public class AnalyticsDtos {

    public static class ChartPoint {
        private String label;
        private Long completed;
        private Long pending;
        private Double percentage;

        public ChartPoint(String label, Long completed, Long pending, Double percentage) {
            this.label = label;
            this.completed = completed;
            this.pending = pending;
            this.percentage = percentage;
        }

        public String getLabel() { return label; }
        public Long getCompleted() { return completed; }
        public Long getPending() { return pending; }
        public Double getPercentage() { return percentage; }
    }

    public static class CategoryPerformance {
        private String category;
        private String color;
        private Long completedCount;

        public CategoryPerformance(String category, String color, Long completedCount) {
            this.category = category;
            this.color = color;
            this.completedCount = completedCount;
        }

        public String getCategory() { return category; }
        public String getColor() { return color; }
        public Long getCompletedCount() { return completedCount; }
    }

    public static class AchievementDto {
        private Long id;
        private String code;
        private String title;
        private String description;
        private String icon;
        private String badgeColor;
        private boolean unlocked;
        private LocalDateTime unlockedAt;

        public AchievementDto(Long id, String code, String title, String description, String icon,
                              String badgeColor, boolean unlocked, LocalDateTime unlockedAt) {
            this.id = id;
            this.code = code;
            this.title = title;
            this.description = description;
            this.icon = icon;
            this.badgeColor = badgeColor;
            this.unlocked = unlocked;
            this.unlockedAt = unlockedAt;
        }

        public Long getId() { return id; }
        public String getCode() { return code; }
        public String getTitle() { return title; }
        public String getDescription() { return description; }
        public String getIcon() { return icon; }
        public String getBadgeColor() { return badgeColor; }
        public boolean isUnlocked() { return unlocked; }
        public LocalDateTime getUnlockedAt() { return unlockedAt; }
    }

    public static class MilestoneDto {
        private String title;
        private String challengeName;
        private int targetDay;
        private int currentDay;
        private int daysRemaining;

        public MilestoneDto(String title, String challengeName, int targetDay, int currentDay, int daysRemaining) {
            this.title = title;
            this.challengeName = challengeName;
            this.targetDay = targetDay;
            this.currentDay = currentDay;
            this.daysRemaining = daysRemaining;
        }

        public String getTitle() { return title; }
        public String getChallengeName() { return challengeName; }
        public int getTargetDay() { return targetDay; }
        public int getCurrentDay() { return currentDay; }
        public int getDaysRemaining() { return daysRemaining; }
    }

    public static class DashboardDto {
        private long activeChallenges;
        private int currentDay;
        private int totalDurationDays;
        private double overallCompletionPercentage;
        private int currentStreak;
        private int longestStreak;
        private long totalCompletedTasks;
        private long pendingTasksToday;
        private String motivationalMessage;
        private List<ChallengeDtos.ChallengeResponse> challenges;
        private List<TaskDtos.TaskResponse> todaysTasks;
        private List<ChartPoint> dailyChart;
        private List<ChartPoint> weeklyChart;
        private List<AchievementDto> achievements;
        private List<MilestoneDto> upcomingMilestones;
        private List<ActivityLogDto> recentActivity;

        public long getActiveChallenges() { return activeChallenges; }
        public void setActiveChallenges(long activeChallenges) { this.activeChallenges = activeChallenges; }
        public int getCurrentDay() { return currentDay; }
        public void setCurrentDay(int currentDay) { this.currentDay = currentDay; }
        public int getTotalDurationDays() { return totalDurationDays; }
        public void setTotalDurationDays(int totalDurationDays) { this.totalDurationDays = totalDurationDays; }
        public double getOverallCompletionPercentage() { return overallCompletionPercentage; }
        public void setOverallCompletionPercentage(double overallCompletionPercentage) { this.overallCompletionPercentage = overallCompletionPercentage; }
        public int getCurrentStreak() { return currentStreak; }
        public void setCurrentStreak(int currentStreak) { this.currentStreak = currentStreak; }
        public int getLongestStreak() { return longestStreak; }
        public void setLongestStreak(int longestStreak) { this.longestStreak = longestStreak; }
        public long getTotalCompletedTasks() { return totalCompletedTasks; }
        public void setTotalCompletedTasks(long totalCompletedTasks) { this.totalCompletedTasks = totalCompletedTasks; }
        public long getPendingTasksToday() { return pendingTasksToday; }
        public void setPendingTasksToday(long pendingTasksToday) { this.pendingTasksToday = pendingTasksToday; }
        public String getMotivationalMessage() { return motivationalMessage; }
        public void setMotivationalMessage(String motivationalMessage) { this.motivationalMessage = motivationalMessage; }
        public List<ChallengeDtos.ChallengeResponse> getChallenges() { return challenges; }
        public void setChallenges(List<ChallengeDtos.ChallengeResponse> challenges) { this.challenges = challenges; }
        public List<TaskDtos.TaskResponse> getTodaysTasks() { return todaysTasks; }
        public void setTodaysTasks(List<TaskDtos.TaskResponse> todaysTasks) { this.todaysTasks = todaysTasks; }
        public List<ChartPoint> getDailyChart() { return dailyChart; }
        public void setDailyChart(List<ChartPoint> dailyChart) { this.dailyChart = dailyChart; }
        public List<ChartPoint> getWeeklyChart() { return weeklyChart; }
        public void setWeeklyChart(List<ChartPoint> weeklyChart) { this.weeklyChart = weeklyChart; }
        public List<AchievementDto> getAchievements() { return achievements; }
        public void setAchievements(List<AchievementDto> achievements) { this.achievements = achievements; }
        public List<MilestoneDto> getUpcomingMilestones() { return upcomingMilestones; }
        public void setUpcomingMilestones(List<MilestoneDto> upcomingMilestones) { this.upcomingMilestones = upcomingMilestones; }
        public List<ActivityLogDto> getRecentActivity() { return recentActivity; }
        public void setRecentActivity(List<ActivityLogDto> recentActivity) { this.recentActivity = recentActivity; }
    }

    public static class AnalyticsReportDto {
        private long totalCompleted;
        private long totalPendingOrMissed;
        private double overallSuccessRate;
        private int currentStreak;
        private int longestStreak;
        private List<ChartPoint> dailyTrend;
        private List<ChartPoint> weeklyPerformance;
        private List<ChartPoint> heatmapData;
        private List<ChartPoint> streakHistory;
        private List<CategoryPerformance> categoryPerformance;

        public long getTotalCompleted() { return totalCompleted; }
        public void setTotalCompleted(long totalCompleted) { this.totalCompleted = totalCompleted; }
        public long getTotalPendingOrMissed() { return totalPendingOrMissed; }
        public void setTotalPendingOrMissed(long totalPendingOrMissed) { this.totalPendingOrMissed = totalPendingOrMissed; }
        public double getOverallSuccessRate() { return overallSuccessRate; }
        public void setOverallSuccessRate(double overallSuccessRate) { this.overallSuccessRate = overallSuccessRate; }
        public int getCurrentStreak() { return currentStreak; }
        public void setCurrentStreak(int currentStreak) { this.currentStreak = currentStreak; }
        public int getLongestStreak() { return longestStreak; }
        public void setLongestStreak(int longestStreak) { this.longestStreak = longestStreak; }
        public List<ChartPoint> getDailyTrend() { return dailyTrend; }
        public void setDailyTrend(List<ChartPoint> dailyTrend) { this.dailyTrend = dailyTrend; }
        public List<ChartPoint> getWeeklyPerformance() { return weeklyPerformance; }
        public void setWeeklyPerformance(List<ChartPoint> weeklyPerformance) { this.weeklyPerformance = weeklyPerformance; }
        public List<ChartPoint> getHeatmapData() { return heatmapData; }
        public void setHeatmapData(List<ChartPoint> heatmapData) { this.heatmapData = heatmapData; }
        public List<ChartPoint> getStreakHistory() { return streakHistory; }
        public void setStreakHistory(List<ChartPoint> streakHistory) { this.streakHistory = streakHistory; }
        public List<CategoryPerformance> getCategoryPerformance() { return categoryPerformance; }
        public void setCategoryPerformance(List<CategoryPerformance> categoryPerformance) { this.categoryPerformance = categoryPerformance; }
    }

    public static class ActivityLogDto {
        private Long id;
        private String activityType;
        private String title;
        private String description;
        private LocalDateTime createdAt;

        public ActivityLogDto(Long id, String activityType, String title, String description, LocalDateTime createdAt) {
            this.id = id;
            this.activityType = activityType;
            this.title = title;
            this.description = description;
            this.createdAt = createdAt;
        }

        public Long getId() { return id; }
        public String getActivityType() { return activityType; }
        public String getTitle() { return title; }
        public String getDescription() { return description; }
        public LocalDateTime getCreatedAt() { return createdAt; }
    }
}
