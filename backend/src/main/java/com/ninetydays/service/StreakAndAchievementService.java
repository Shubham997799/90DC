package com.ninetydays.service;

import com.ninetydays.entity.*;
import com.ninetydays.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class StreakAndAchievementService {

    private final TaskCompletionRepository completionRepository;
    private final ChallengeDayRepository challengeDayRepository;
    private final ChallengeRepository challengeRepository;
    private final UserSettingsRepository settingsRepository;
    private final AchievementDefinitionRepository achievementDefRepository;
    private final UserAchievementRepository userAchievementRepository;
    private final NotificationRepository notificationRepository;
    private final ActivityLogService activityLogService;

    public StreakAndAchievementService(TaskCompletionRepository completionRepository,
                                       ChallengeDayRepository challengeDayRepository,
                                       ChallengeRepository challengeRepository,
                                       UserSettingsRepository settingsRepository,
                                       AchievementDefinitionRepository achievementDefRepository,
                                       UserAchievementRepository userAchievementRepository,
                                       NotificationRepository notificationRepository,
                                       ActivityLogService activityLogService) {
        this.completionRepository = completionRepository;
        this.challengeDayRepository = challengeDayRepository;
        this.challengeRepository = challengeRepository;
        this.settingsRepository = settingsRepository;
        this.achievementDefRepository = achievementDefRepository;
        this.userAchievementRepository = userAchievementRepository;
        this.notificationRepository = notificationRepository;
        this.activityLogService = activityLogService;
    }

    public static class StreakStats {
        public final int currentStreak;
        public final int longestStreak;
        public final int activeDaysCount;

        public StreakStats(int currentStreak, int longestStreak, int activeDaysCount) {
            this.currentStreak = currentStreak;
            this.longestStreak = longestStreak;
            this.activeDaysCount = activeDaysCount;
        }
    }

    public StreakStats calculateStreaks(Long userId) {
        int minTasks = settingsRepository.findByUserId(userId)
                .map(UserSettings::getMinTasksForStreak)
                .orElse(1);

        List<TaskCompletion> completed = completionRepository.findByUserIdAndStatus(userId, "COMPLETED");
        Map<LocalDate, Long> dailyCounts = completed.stream()
                .collect(Collectors.groupingBy(TaskCompletion::getScheduledDate, Collectors.counting()));

        Set<LocalDate> activeDates = dailyCounts.entrySet().stream()
                .filter(e -> e.getValue() >= minTasks)
                .map(Map.Entry::getKey)
                .collect(Collectors.toSet());

        Set<LocalDate> restDates = challengeDayRepository.findByUserIdAndIsRestDayTrue(userId).stream()
                .map(ChallengeDay::getCalendarDate)
                .collect(Collectors.toSet());

        if (activeDates.isEmpty()) {
            return new StreakStats(0, 0, 0);
        }

        // Calculate current streak walking backwards from today (allowing today to be pending if yesterday was active)
        LocalDate today = LocalDate.now();
        int currentStreak = 0;
        LocalDate cursor = today;

        if (!activeDates.contains(today) && !restDates.contains(today)) {
            cursor = today.minusDays(1);
        }

        while (activeDates.contains(cursor) || restDates.contains(cursor)) {
            if (activeDates.contains(cursor)) {
                currentStreak++;
            }
            cursor = cursor.minusDays(1);
            if (cursor.isBefore(today.minusDays(3650))) break;
        }

        // Calculate longest streak across all recorded active/rest dates
        TreeSet<LocalDate> allDates = new TreeSet<>(activeDates);
        allDates.addAll(restDates);
        int longestStreak = 0;
        if (!allDates.isEmpty()) {
            LocalDate minDate = allDates.first();
            LocalDate maxDate = allDates.last().isAfter(today) ? today : allDates.last();
            int running = 0;
            for (LocalDate d = minDate; !d.isAfter(maxDate); d = d.plusDays(1)) {
                if (activeDates.contains(d)) {
                    running++;
                    longestStreak = Math.max(longestStreak, running);
                } else if (restDates.contains(d)) {
                    // Rest days preserve streak without breaking it
                } else {
                    running = 0;
                }
            }
        }

        return new StreakStats(currentStreak, Math.max(longestStreak, currentStreak), activeDates.size());
    }

    @Transactional
    public void evaluateAndUnlock(User user) {
        StreakStats stats = calculateStreaks(user.getId());
        long completedTasks = completionRepository.countByUserIdAndStatus(user.getId(), "COMPLETED");
        long completedChallenges = challengeRepository.countByUserIdAndStatus(user.getId(), "COMPLETED");

        List<AchievementDefinition> defs = achievementDefRepository.findAll();
        for (AchievementDefinition def : defs) {
            if (userAchievementRepository.existsByUserIdAndAchievementId(user.getId(), def.getId())) {
                continue;
            }
            boolean unlocked = false;
            switch (def.getRequirementType()) {
                case "TASKS_COMPLETED":
                    unlocked = completedTasks >= def.getRequirementValue();
                    break;
                case "STREAK_DAYS":
                    unlocked = stats.longestStreak >= def.getRequirementValue();
                    break;
                case "ACTIVE_DAYS":
                    unlocked = stats.activeDaysCount >= def.getRequirementValue();
                    break;
                case "CHALLENGES_COMPLETED":
                    unlocked = completedChallenges >= def.getRequirementValue();
                    break;
                default:
                    break;
            }

            if (unlocked) {
                UserAchievement ua = new UserAchievement();
                ua.setUser(user);
                ua.setAchievement(def);
                userAchievementRepository.save(ua);

                Notification notif = new Notification();
                notif.setUser(user);
                notif.setTitle("Achievement Unlocked: " + def.getTitle());
                notif.setMessage(def.getDescription());
                notif.setType("ACHIEVEMENT");
                notificationRepository.save(notif);

                activityLogService.log(user, null, "ACHIEVEMENT_UNLOCKED",
                        "Unlocked badge: " + def.getTitle(), def.getDescription());
            }
        }
    }
}
