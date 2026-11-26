package com.ninetydays.service;

import com.ninetydays.dto.AnalyticsDtos.*;
import com.ninetydays.dto.ChallengeDtos.ChallengeResponse;
import com.ninetydays.dto.TaskDtos.TaskResponse;
import com.ninetydays.entity.*;
import com.ninetydays.repository.*;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AnalyticsService {

    private final ChallengeRepository challengeRepository;
    private final ChallengeTaskRepository taskRepository;
    private final TaskCompletionRepository completionRepository;
    private final AchievementDefinitionRepository achievementDefRepository;
    private final UserAchievementRepository userAchievementRepository;
    private final ActivityLogRepository activityLogRepository;
    private final AuthService authService;
    private final ChallengeService challengeService;
    private final TaskService taskService;
    private final StreakAndAchievementService streakService;

    public AnalyticsService(ChallengeRepository challengeRepository,
                            ChallengeTaskRepository taskRepository,
                            TaskCompletionRepository completionRepository,
                            AchievementDefinitionRepository achievementDefRepository,
                            UserAchievementRepository userAchievementRepository,
                            ActivityLogRepository activityLogRepository,
                            AuthService authService,
                            ChallengeService challengeService,
                            TaskService taskService,
                            StreakAndAchievementService streakService) {
        this.challengeRepository = challengeRepository;
        this.taskRepository = taskRepository;
        this.completionRepository = completionRepository;
        this.achievementDefRepository = achievementDefRepository;
        this.userAchievementRepository = userAchievementRepository;
        this.activityLogRepository = activityLogRepository;
        this.authService = authService;
        this.challengeService = challengeService;
        this.taskService = taskService;
        this.streakService = streakService;
    }

    public DashboardDto getDashboard() {
        User user = authService.getCurrentUser();
        LocalDate today = LocalDate.now();

        List<ChallengeResponse> allChallenges = challengeService.getChallenges("ALL");
        List<ChallengeResponse> activeChallenges = allChallenges.stream()
                .filter(c -> "ACTIVE".equals(c.getStatus()))
                .collect(Collectors.toList());

        List<TaskResponse> todaysTasks = taskService.getTasksForDate(today, null);
        long pendingToday = todaysTasks.stream()
                .filter(t -> !"COMPLETED".equals(t.getStatus()) && !"SKIPPED".equals(t.getStatus()))
                .count();

        StreakAndAchievementService.StreakStats streaks = streakService.calculateStreaks(user.getId());
        long totalCompleted = completionRepository.countByUserIdAndStatus(user.getId(), "COMPLETED");

        int currentDay = activeChallenges.stream()
                .mapToInt(ChallengeResponse::getCurrentDay)
                .max()
                .orElse(0);
        int duration = activeChallenges.stream()
                .mapToInt(ChallengeResponse::getDurationDays)
                .max()
                .orElse(90);

        double overallPct = activeChallenges.isEmpty() ? 0.0
                : Math.round(activeChallenges.stream().mapToDouble(ChallengeResponse::getProgressPercentage).average().orElse(0.0) * 10.0) / 10.0;

        DashboardDto dto = new DashboardDto();
        dto.setActiveChallenges(activeChallenges.size());
        dto.setCurrentDay(currentDay);
        dto.setTotalDurationDays(duration);
        dto.setOverallCompletionPercentage(overallPct);
        dto.setCurrentStreak(streaks.currentStreak);
        dto.setLongestStreak(streaks.longestStreak);
        dto.setTotalCompletedTasks(totalCompleted);
        dto.setPendingTasksToday(pendingToday);
        dto.setMotivationalMessage(buildMotivation(currentDay, streaks.currentStreak, todaysTasks.size(), pendingToday));
        dto.setChallenges(activeChallenges);
        dto.setTodaysTasks(todaysTasks);
        dto.setDailyChart(buildDailyTrend(user.getId(), today.minusDays(6), today, null));
        dto.setWeeklyChart(buildWeeklyPerformance(user.getId(), today.minusWeeks(5), today, null));
        dto.setAchievements(getAchievementsForUser(user.getId()));
        dto.setUpcomingMilestones(buildUpcomingMilestones(activeChallenges));
        dto.setRecentActivity(activityLogRepository.findTop15ByUserIdOrderByCreatedAtDesc(user.getId()).stream()
                .map(a -> new ActivityLogDto(a.getId(), a.getActivityType(), a.getTitle(), a.getDescription(), a.getCreatedAt()))
                .collect(Collectors.toList()));
        return dto;
    }

    public AnalyticsReportDto getReport(LocalDate startDate, LocalDate endDate, Long challengeId) {
        User user = authService.getCurrentUser();
        LocalDate end = endDate != null ? endDate : LocalDate.now();
        LocalDate start = startDate != null ? startDate : end.minusDays(29);

        List<ChartPoint> dailyTrend = buildDailyTrend(user.getId(), start, end, challengeId);
        List<ChartPoint> weeklyPerf = buildWeeklyPerformance(user.getId(), start, end, challengeId);

        long totalCompleted = dailyTrend.stream().mapToLong(ChartPoint::getCompleted).sum();
        long totalPending = dailyTrend.stream().mapToLong(ChartPoint::getPending).sum();
        long totalAll = totalCompleted + totalPending;
        double successRate = totalAll > 0 ? Math.round((totalCompleted * 1000.0) / totalAll) / 10.0 : 0.0;

        StreakAndAchievementService.StreakStats streaks = streakService.calculateStreaks(user.getId());

        // Category performance
        List<TaskCompletion> completions = challengeId != null
                ? completionRepository.findByChallengeIdAndScheduledDateBetween(challengeId, start, end)
                : completionRepository.findByUserIdAndScheduledDateBetween(user.getId(), start, end);

        Map<String, Long> catCounts = new HashMap<>();
        Map<String, String> catColors = new HashMap<>();
        for (TaskCompletion tc : completions) {
            if (!"COMPLETED".equals(tc.getStatus())) continue;
            ChallengeCategory cat = tc.getChallenge().getCategory();
            catCounts.merge(cat.getName(), 1L, Long::sum);
            catColors.put(cat.getName(), cat.getColor());
        }
        List<CategoryPerformance> categoryPerf = catCounts.entrySet().stream()
                .map(e -> new CategoryPerformance(e.getKey(), catColors.get(e.getKey()), e.getValue()))
                .collect(Collectors.toList());

        // Streak history (weekly active days)
        List<ChartPoint> streakHistory = buildStreakHistory(user.getId(), end);

        AnalyticsReportDto report = new AnalyticsReportDto();
        report.setTotalCompleted(totalCompleted);
        report.setTotalPendingOrMissed(totalPending);
        report.setOverallSuccessRate(successRate);
        report.setCurrentStreak(streaks.currentStreak);
        report.setLongestStreak(streaks.longestStreak);
        report.setDailyTrend(dailyTrend);
        report.setWeeklyPerformance(weeklyPerf);
        report.setHeatmapData(dailyTrend);
        report.setStreakHistory(streakHistory);
        report.setCategoryPerformance(categoryPerf);
        return report;
    }

    public List<AchievementDto> getAchievementsForUser(Long userId) {
        List<AchievementDefinition> defs = achievementDefRepository.findAll();
        Map<Long, UserAchievement> unlockedMap = userAchievementRepository.findByUserIdOrderByUnlockedAtDesc(userId)
                .stream()
                .collect(Collectors.toMap(ua -> ua.getAchievement().getId(), ua -> ua, (a, b) -> a));

        return defs.stream().map(def -> {
            UserAchievement ua = unlockedMap.get(def.getId());
            return new AchievementDto(
                    def.getId(), def.getCode(), def.getTitle(), def.getDescription(),
                    def.getIcon(), def.getBadgeColor(), ua != null, ua != null ? ua.getUnlockedAt() : null
            );
        }).collect(Collectors.toList());
    }

    private List<ChartPoint> buildDailyTrend(Long userId, LocalDate start, LocalDate end, Long challengeId) {
        List<Challenge> challenges = challengeId != null
                ? challengeRepository.findByIdAndUserId(challengeId, userId).map(Collections::singletonList).orElse(Collections.emptyList())
                : challengeRepository.findByUserIdOrderByCreatedAtDesc(userId);

        List<ChallengeTask> allTasks = challengeId != null
                ? taskRepository.findByChallengeIdAndUserIdAndIsActiveTrueOrderByCreatedAtAsc(challengeId, userId)
                : taskRepository.findByUserIdAndIsActiveTrueOrderByScheduledTimeAscCreatedAtAsc(userId);

        List<TaskCompletion> completions = challengeId != null
                ? completionRepository.findByChallengeIdAndScheduledDateBetween(challengeId, start, end)
                : completionRepository.findByUserIdAndScheduledDateBetween(userId, start, end);

        Map<LocalDate, Long> completedByDate = completions.stream()
                .filter(c -> "COMPLETED".equals(c.getStatus()))
                .collect(Collectors.groupingBy(TaskCompletion::getScheduledDate, Collectors.counting()));

        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("MMM d");
        List<ChartPoint> points = new ArrayList<>();
        for (LocalDate d = start; !d.isAfter(end); d = d.plusDays(1)) {
            final LocalDate date = d;
            long scheduled = 0;
            for (ChallengeTask t : allTasks) {
                Challenge ch = t.getChallenge();
                if ("ARCHIVED".equalsIgnoreCase(ch.getStatus())) continue;
                if (challenges.stream().anyMatch(c -> c.getId().equals(ch.getId()))
                        && taskService.isTaskScheduledForDate(t, ch, date)) {
                    scheduled++;
                }
            }
            long completed = completedByDate.getOrDefault(date, 0L);
            long pending = Math.max(0, scheduled - completed);
            double pct = scheduled > 0 ? Math.min(100.0, Math.round((completed * 1000.0) / scheduled) / 10.0) : 0.0;
            points.add(new ChartPoint(date.format(fmt), completed, pending, pct));
        }
        return points;
    }

    private List<ChartPoint> buildWeeklyPerformance(Long userId, LocalDate start, LocalDate end, Long challengeId) {
        List<ChartPoint> daily = buildDailyTrend(userId, start, end, challengeId);
        List<ChartPoint> weekly = new ArrayList<>();
        int weekNum = 1;
        for (int i = 0; i < daily.size(); i += 7) {
            int to = Math.min(i + 7, daily.size());
            long comp = 0;
            long pend = 0;
            for (int j = i; j < to; j++) {
                comp += daily.get(j).getCompleted();
                pend += daily.get(j).getPending();
            }
            long tot = comp + pend;
            double pct = tot > 0 ? Math.round((comp * 1000.0) / tot) / 10.0 : 0.0;
            weekly.add(new ChartPoint("Week " + weekNum++, comp, pend, pct));
        }
        return weekly;
    }

    private List<ChartPoint> buildStreakHistory(Long userId, LocalDate end) {
        LocalDate start = end.minusWeeks(7).plusDays(1);
        List<TaskCompletion> completions = completionRepository.findByUserIdAndScheduledDateBetween(userId, start, end);
        Set<LocalDate> activeDates = completions.stream()
                .filter(c -> "COMPLETED".equals(c.getStatus()))
                .map(TaskCompletion::getScheduledDate)
                .collect(Collectors.toSet());

        List<ChartPoint> history = new ArrayList<>();
        for (int w = 0; w < 8; w++) {
            LocalDate wStart = start.plusWeeks(w);
            LocalDate wEnd = wStart.plusDays(6);
            long activeInWeek = 0;
            for (LocalDate d = wStart; !d.isAfter(wEnd); d = d.plusDays(1)) {
                if (activeDates.contains(d)) activeInWeek++;
            }
            history.add(new ChartPoint("W" + (w + 1), activeInWeek, 7 - activeInWeek, Math.round((activeInWeek * 1000.0) / 7.0) / 10.0));
        }
        return history;
    }

    private List<MilestoneDto> buildUpcomingMilestones(List<ChallengeResponse> activeChallenges) {
        int[] targets = {7, 15, 30, 45, 60, 75, 90};
        List<MilestoneDto> milestones = new ArrayList<>();
        for (ChallengeResponse ch : activeChallenges) {
            for (int t : targets) {
                if (t <= ch.getDurationDays() && ch.getCurrentDay() < t) {
                    milestones.add(new MilestoneDto(
                            "Day " + t + " Milestone",
                            ch.getName(),
                            t,
                            ch.getCurrentDay(),
                            t - ch.getCurrentDay()
                    ));
                    break;
                }
            }
        }
        return milestones;
    }

    private String buildMotivation(int currentDay, int streak, int totalToday, long pendingToday) {
        if (totalToday > 0 && pendingToday == 0) {
            return "All today's tasks complete! You're building unstoppable momentum.";
        }
        if (streak >= 7) {
            return "You're on a " + streak + "-day streak! Consistency beats perfection.";
        }
        if (currentDay > 0) {
            return "You're on Day " + currentDay + ". Keep showing up — small steps every day create big results!";
        }
        return "Every 90-day transformation starts with Day 1. Create your challenge and begin today!";
    }
}
