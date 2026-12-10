package com.ninetydays.service;

import com.ninetydays.dto.ChallengeDtos.*;
import com.ninetydays.entity.*;
import com.ninetydays.exception.ResourceNotFoundException;
import com.ninetydays.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class ChallengeService {

    private final ChallengeRepository challengeRepository;
    private final ChallengeCategoryRepository categoryRepository;
    private final ChallengeTaskRepository taskRepository;
    private final TaskCompletionRepository completionRepository;
    private final ChallengeDayRepository challengeDayRepository;
    private final AuthService authService;
    private final ActivityLogService activityLogService;
    private final TaskService taskService;
    private final StreakAndAchievementService streakAndAchievementService;
    private final ProductEventService productEventService;

    public ChallengeService(ChallengeRepository challengeRepository,
                            ChallengeCategoryRepository categoryRepository,
                            ChallengeTaskRepository taskRepository,
                            TaskCompletionRepository completionRepository,
                            ChallengeDayRepository challengeDayRepository,
                            AuthService authService,
                            ActivityLogService activityLogService,
                            TaskService taskService,
                            StreakAndAchievementService streakAndAchievementService,
                            ProductEventService productEventService) {
        this.challengeRepository = challengeRepository;
        this.categoryRepository = categoryRepository;
        this.taskRepository = taskRepository;
        this.completionRepository = completionRepository;
        this.challengeDayRepository = challengeDayRepository;
        this.authService = authService;
        this.activityLogService = activityLogService;
        this.taskService = taskService;
        this.streakAndAchievementService = streakAndAchievementService;
        this.productEventService = productEventService;
    }

    @org.springframework.transaction.annotation.Transactional(readOnly = true)
    public List<ChallengeResponse> getChallenges(String status) {
        User user = authService.getCurrentUser();
        List<Challenge> list = (status != null && !status.trim().isEmpty() && !"ALL".equalsIgnoreCase(status))
                ? challengeRepository.findByUserIdAndStatusOrderByCreatedAtDesc(user.getId(), status.toUpperCase())
                : challengeRepository.findByUserIdOrderByCreatedAtDesc(user.getId());
        if (list.isEmpty()) {
            return Collections.emptyList();
        }
        Map<Long, List<ChallengeTask>> tasksByChallenge = taskRepository
                .findByUserIdAndIsActiveTrueOrderByScheduledTimeAscCreatedAtAsc(user.getId())
                .stream()
                .collect(Collectors.groupingBy(t -> t.getChallenge().getId()));
        Map<Long, List<TaskCompletion>> completionsByChallenge = completionRepository
                .findByUserIdWithDetails(user.getId())
                .stream()
                .collect(Collectors.groupingBy(tc -> tc.getChallenge().getId()));

        return list.stream()
                .map(c -> toResponse(
                        c,
                        tasksByChallenge.getOrDefault(c.getId(), Collections.emptyList()),
                        completionsByChallenge.getOrDefault(c.getId(), Collections.emptyList())
                ))
                .collect(Collectors.toList());
    }

    @org.springframework.transaction.annotation.Transactional(readOnly = true)
    public ChallengeResponse getChallenge(Long id) {
        User user = authService.getCurrentUser();
        Challenge challenge = challengeRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Challenge not found"));
        return toResponse(challenge);
    }

    @Transactional
    public ChallengeResponse createChallenge(ChallengeRequest req) {
        User user = authService.getCurrentUser();
        ChallengeCategory category = categoryRepository.findById(req.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));

        int duration = req.getDurationDays() != null ? req.getDurationDays() : 90;
        Challenge challenge = new Challenge();
        challenge.setUser(user);
        challenge.setCategory(category);
        challenge.setName(req.getName().trim());
        challenge.setDescription(req.getDescription());
        challenge.setPersonalGoal(req.getPersonalGoal());
        challenge.setDailyTarget(req.getDailyTarget() != null ? req.getDailyTarget() : 1);
        challenge.setIcon(req.getIcon() != null ? req.getIcon() : category.getIcon());
        challenge.setStartDate(req.getStartDate());
        challenge.setDurationDays(duration);
        challenge.setEndDate(req.getStartDate().plusDays(duration - 1L));
        challenge.setStatus("ACTIVE");

        challenge = challengeRepository.save(challenge);

        // Pre-populate challenge days
        List<ChallengeDay> days = new ArrayList<>(duration);
        for (int i = 1; i <= duration; i++) {
            ChallengeDay day = new ChallengeDay();
            day.setChallenge(challenge);
            day.setUser(user);
            day.setDayNumber(i);
            day.setCalendarDate(challenge.getStartDate().plusDays(i - 1L));
            day.setIsRestDay(false);
            days.add(day);
        }
        challengeDayRepository.saveAll(days);

        activityLogService.log(user, challenge, "CHALLENGE_CREATED",
                "Started challenge: " + challenge.getName(), duration + "-day journey");
        productEventService.track(user.getId(), "CHALLENGE_CREATED", "WEB", null);

        return toResponse(challenge);
    }

    @Transactional
    public ChallengeResponse updateChallenge(Long id, ChallengeRequest req) {
        User user = authService.getCurrentUser();
        Challenge challenge = challengeRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Challenge not found"));
        ChallengeCategory category = categoryRepository.findById(req.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));

        challenge.setName(req.getName().trim());
        challenge.setDescription(req.getDescription());
        challenge.setCategory(category);
        challenge.setPersonalGoal(req.getPersonalGoal());
        if (req.getDailyTarget() != null) challenge.setDailyTarget(req.getDailyTarget());
        if (req.getIcon() != null) challenge.setIcon(req.getIcon());
        challenge = challengeRepository.save(challenge);

        return toResponse(challenge);
    }

    @Transactional
    public ChallengeResponse changeStatus(Long id, String newStatus) {
        User user = authService.getCurrentUser();
        Challenge challenge = challengeRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Challenge not found"));
        challenge.setStatus(newStatus);
        challenge = challengeRepository.save(challenge);

        String type = "CHALLENGE_" + newStatus;
        activityLogService.log(user, challenge, type,
                "Challenge " + newStatus.toLowerCase() + ": " + challenge.getName(), null);

        if ("COMPLETED".equals(newStatus)) {
            streakAndAchievementService.evaluateAndUnlock(user);
        }
        return toResponse(challenge);
    }

    @Transactional
    public void deleteChallenge(Long id) {
        User user = authService.getCurrentUser();
        Challenge challenge = challengeRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Challenge not found"));
        challengeRepository.delete(challenge);
    }

    public ChallengeResponse toResponse(Challenge c) {
        List<ChallengeTask> activeTasks = taskRepository.findByChallengeIdAndUserIdAndIsActiveTrueOrderByCreatedAtAsc(
                c.getId(), c.getUser().getId());
        List<TaskCompletion> completions = completionRepository.findByChallengeIdAndScheduledDateBetween(
                c.getId(), c.getStartDate(), c.getEndDate());
        return toResponse(c, activeTasks, completions);
    }

    public ChallengeResponse toResponse(Challenge c, List<ChallengeTask> activeTasks, List<TaskCompletion> completions) {
        ChallengeResponse dto = new ChallengeResponse();
        dto.setId(c.getId());
        dto.setName(c.getName());
        dto.setDescription(c.getDescription());
        dto.setCategoryId(c.getCategory().getId());
        dto.setCategoryName(c.getCategory().getName());
        dto.setCategoryColor(c.getCategory().getColor());
        dto.setIcon(c.getIcon());
        dto.setPersonalGoal(c.getPersonalGoal());
        dto.setDailyTarget(c.getDailyTarget());
        dto.setStartDate(c.getStartDate());
        dto.setEndDate(c.getEndDate());
        dto.setDurationDays(c.getDurationDays());
        dto.setStatus(c.getStatus());

        LocalDate today = LocalDate.now();
        int currentDay = 0;
        if (!today.isBefore(c.getStartDate())) {
            long diff = ChronoUnit.DAYS.between(c.getStartDate(), today) + 1;
            currentDay = (int) Math.min(diff, c.getDurationDays());
        }
        dto.setCurrentDay(currentDay);
        dto.setRemainingDays(Math.max(0, c.getDurationDays() - currentDay));

        dto.setTotalTasks((long) activeTasks.size());

        long completedCount = 0;
        Map<LocalDate, Long> completedByDate = new HashMap<>();
        for (TaskCompletion tc : completions) {
            if ("COMPLETED".equals(tc.getStatus())
                    && !tc.getScheduledDate().isBefore(c.getStartDate())
                    && !tc.getScheduledDate().isAfter(c.getEndDate())) {
                completedCount++;
                completedByDate.merge(tc.getScheduledDate(), 1L, Long::sum);
            }
        }
        dto.setCompletedTasksCount(completedCount);

        int completedDays = 0;
        long totalScheduledSoFar = 0;
        LocalDate upTo = today.isBefore(c.getEndDate()) ? today : c.getEndDate();
        if (!upTo.isBefore(c.getStartDate()) && !activeTasks.isEmpty()) {
            for (LocalDate d = c.getStartDate(); !d.isAfter(upTo); d = d.plusDays(1)) {
                long scheduledForDay = 0;
                for (ChallengeTask t : activeTasks) {
                    if (taskService.isTaskScheduledForDate(t, c, d)) {
                        scheduledForDay++;
                    }
                }
                totalScheduledSoFar += scheduledForDay;
                long doneForDay = completedByDate.getOrDefault(d, 0L);
                if (scheduledForDay > 0 && doneForDay >= scheduledForDay) {
                    completedDays++;
                }
            }
        }
        dto.setCompletedDays(completedDays);

        double pct = 0.0;
        if (!activeTasks.isEmpty() && currentDay > 0) {
            if (totalScheduledSoFar > 0) {
                pct = Math.min(100.0, Math.round((completedCount * 1000.0) / totalScheduledSoFar) / 10.0);
            }
        } else if (c.getDurationDays() > 0) {
            pct = Math.min(100.0, Math.round((completedDays * 1000.0) / c.getDurationDays()) / 10.0);
        }
        dto.setProgressPercentage(pct);
        return dto;
    }
}
