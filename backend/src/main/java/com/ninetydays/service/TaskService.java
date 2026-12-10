package com.ninetydays.service;

import com.ninetydays.dto.TaskDtos.*;
import com.ninetydays.entity.*;
import com.ninetydays.exception.ApiException;
import com.ninetydays.exception.ResourceNotFoundException;
import com.ninetydays.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class TaskService {

    private final ChallengeTaskRepository taskRepository;
    private final ChallengeRepository challengeRepository;
    private final TaskCompletionRepository completionRepository;
    private final UserRepository userRepository;
    private final AuthService authService;
    private final ActivityLogService activityLogService;
    private final StreakAndAchievementService streakAndAchievementService;
    private final OutboxProcessor outboxProcessor;
    private final ProductEventService productEventService;

    public TaskService(ChallengeTaskRepository taskRepository,
                       ChallengeRepository challengeRepository,
                       TaskCompletionRepository completionRepository,
                       UserRepository userRepository,
                       AuthService authService,
                       ActivityLogService activityLogService,
                       StreakAndAchievementService streakAndAchievementService,
                       OutboxProcessor outboxProcessor,
                       ProductEventService productEventService) {
        this.taskRepository = taskRepository;
        this.challengeRepository = challengeRepository;
        this.completionRepository = completionRepository;
        this.userRepository = userRepository;
        this.authService = authService;
        this.activityLogService = activityLogService;
        this.streakAndAchievementService = streakAndAchievementService;
        this.outboxProcessor = outboxProcessor;
        this.productEventService = productEventService;
    }

    public boolean isTaskScheduledForDate(ChallengeTask task, Challenge challenge, LocalDate date) {
        if (!Boolean.TRUE.equals(task.getIsActive())) return false;
        if (date.isBefore(challenge.getStartDate()) || date.isAfter(challenge.getEndDate())) {
            return false;
        }
        if (!Boolean.TRUE.equals(task.getIsRecurring()) || "NONE".equalsIgnoreCase(task.getRecurrenceType())) {
            return task.getScheduledDate() != null && task.getScheduledDate().equals(date);
        }
        if ("WEEKLY".equalsIgnoreCase(task.getRecurrenceType())) {
            String dayCode = date.getDayOfWeek().name().substring(0, 3);
            if (task.getRecurrenceDays() != null && !task.getRecurrenceDays().trim().isEmpty()) {
                return Arrays.stream(task.getRecurrenceDays().toUpperCase().split(","))
                        .map(String::trim)
                        .anyMatch(d -> d.equals(dayCode));
            }
            return date.getDayOfWeek().equals(challenge.getStartDate().getDayOfWeek());
        }
        // DAILY recurring task
        if (task.getScheduledDate() != null && date.isBefore(task.getScheduledDate())) {
            return false;
        }
        return true;
    }

    @Transactional(readOnly = true)
    public List<TaskResponse> getTasksForDate(LocalDate date, Long challengeId) {
        User user = authService.getCurrentUser();
        LocalDate targetDate = date != null ? date : LocalDate.now();

        List<ChallengeTask> tasks = challengeId != null
                ? taskRepository.findByChallengeIdAndUserIdAndIsActiveTrueOrderByCreatedAtAsc(challengeId, user.getId())
                : taskRepository.findByUserIdAndIsActiveTrueOrderByScheduledTimeAscCreatedAtAsc(user.getId());

        List<TaskCompletion> completions = completionRepository.findByUserIdAndScheduledDate(user.getId(), targetDate);
        return getTasksForDateFromData(tasks, completions, targetDate, challengeId);
    }

    public List<TaskResponse> getTasksForDateFromData(List<ChallengeTask> tasks, List<TaskCompletion> completionsForDate, LocalDate targetDate, Long challengeId) {
        Map<Long, TaskCompletion> completionMap = completionsForDate.stream()
                .filter(c -> targetDate.equals(c.getScheduledDate()))
                .collect(Collectors.toMap(c -> c.getTask().getId(), c -> c, (a, b) -> a));

        LocalDate today = LocalDate.now();
        List<TaskResponse> result = new ArrayList<>();

        for (ChallengeTask task : tasks) {
            Challenge ch = task.getChallenge();
            if ("ARCHIVED".equalsIgnoreCase(ch.getStatus())) continue;
            if (challengeId == null && "PAUSED".equalsIgnoreCase(ch.getStatus())) continue;
            if (!isTaskScheduledForDate(task, ch, targetDate)) continue;

            TaskCompletion comp = completionMap.get(task.getId());
            String status;
            LocalDateTime completedAt = null;
            if (comp != null) {
                status = comp.getStatus();
                completedAt = comp.getCompletedAt();
            } else if (targetDate.isBefore(today)) {
                status = "MISSED";
            } else {
                status = "PENDING";
            }
            result.add(toResponse(task, status, completedAt, targetDate));
        }
        return result;
    }

    @Transactional(readOnly = true)
    public List<TaskResponse> getTaskHistory(Long challengeId, LocalDate startDate, LocalDate endDate) {
        User user = authService.getCurrentUser();
        LocalDate end = endDate != null ? endDate : LocalDate.now();
        LocalDate start = startDate != null ? startDate : end.minusDays(30);

        List<TaskCompletion> completions = challengeId != null
                ? completionRepository.findByChallengeIdAndScheduledDateBetween(challengeId, start, end)
                : completionRepository.findByUserIdAndScheduledDateBetween(user.getId(), start, end);

        return completions.stream()
                .filter(c -> c.getUser().getId().equals(user.getId()))
                .sorted(Comparator.comparing(TaskCompletion::getScheduledDate).reversed())
                .map(c -> toResponse(c.getTask(), c.getStatus(), c.getCompletedAt(), c.getScheduledDate()))
                .collect(Collectors.toList());
    }

    @Transactional
    public TaskResponse createTask(TaskRequest req) {
        User user = authService.getCurrentUser();
        Challenge challenge = challengeRepository.findByIdAndUserId(req.getChallengeId(), user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Challenge not found"));

        ChallengeTask task = new ChallengeTask();
        task.setChallenge(challenge);
        task.setUser(user);
        task.setTitle(req.getTitle().trim());
        task.setDescription(req.getDescription());
        task.setCategory(req.getCategory() != null ? req.getCategory() : challenge.getCategory().getName());
        task.setPriority(req.getPriority() != null ? req.getPriority().toUpperCase() : "MEDIUM");
        task.setScheduledDate(req.getScheduledDate() != null ? req.getScheduledDate() : challenge.getStartDate());
        task.setScheduledTime(req.getScheduledTime());
        task.setReminderTime(req.getReminderTime());
        boolean recurring = req.getIsRecurring() != null ? req.getIsRecurring() : true;
        task.setIsRecurring(recurring);
        task.setRecurrenceType(recurring ? (req.getRecurrenceType() != null ? req.getRecurrenceType().toUpperCase() : "DAILY") : "NONE");
        task.setRecurrenceDays(req.getRecurrenceDays());
        task.setIsActive(true);

        task = taskRepository.save(task);
        activityLogService.log(user, challenge, "TASK_CREATED",
                "Added task: " + task.getTitle(), "Added to " + challenge.getName());
        productEventService.track(user.getId(), "TASK_CREATED", "WEB", null);

        return toResponse(task, "PENDING", null, LocalDate.now());
    }

    @Transactional
    public TaskResponse updateTask(Long taskId, TaskRequest req) {
        User user = authService.getCurrentUser();
        ChallengeTask task = taskRepository.findByIdAndUserId(taskId, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Task not found"));

        task.setTitle(req.getTitle().trim());
        task.setDescription(req.getDescription());
        if (req.getCategory() != null) task.setCategory(req.getCategory());
        if (req.getPriority() != null) task.setPriority(req.getPriority().toUpperCase());
        if (req.getScheduledDate() != null) task.setScheduledDate(req.getScheduledDate());
        task.setScheduledTime(req.getScheduledTime());
        task.setReminderTime(req.getReminderTime());
        if (req.getIsRecurring() != null) {
            task.setIsRecurring(req.getIsRecurring());
            task.setRecurrenceType(req.getIsRecurring()
                    ? (req.getRecurrenceType() != null ? req.getRecurrenceType().toUpperCase() : "DAILY")
                    : "NONE");
        }
        task.setRecurrenceDays(req.getRecurrenceDays());

        task = taskRepository.save(task);
        activityLogService.log(user, task.getChallenge(), "TASK_UPDATED",
                "Updated task: " + task.getTitle(), null);

        return toResponse(task, "PENDING", null, LocalDate.now());
    }

    @Transactional
    public void deleteTask(Long taskId) {
        User user = authService.getCurrentUser();
        ChallengeTask task = taskRepository.findByIdAndUserId(taskId, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Task not found"));
        task.setIsActive(false);
        taskRepository.save(task);
    }

    @Transactional
    public TaskResponse updateCompletionStatus(Long taskId, LocalDate date, String targetStatus) {
        User user = authService.getCurrentUser();
        ChallengeTask task = taskRepository.findByIdAndUserId(taskId, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Task not found"));

        if ("PAUSED".equalsIgnoreCase(task.getChallenge().getStatus())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Cannot update tasks on a paused challenge. Resume it first.");
        }

        LocalDate targetDate = date != null ? date : LocalDate.now();
        TaskCompletion completion = completionRepository.findByTaskIdAndScheduledDate(task.getId(), targetDate)
                .orElseGet(() -> {
                    TaskCompletion tc = new TaskCompletion();
                    tc.setTask(task);
                    tc.setChallenge(task.getChallenge());
                    tc.setUser(user);
                    tc.setScheduledDate(targetDate);
                    return tc;
                });

        completion.setStatus(targetStatus);
        if ("COMPLETED".equals(targetStatus)) {
            boolean wasAlreadyCompleted = completion.getId() != null && completion.getCompletedAt() != null;
            completion.setCompletedAt(LocalDateTime.now());
            activityLogService.log(user, task.getChallenge(), "TASK_COMPLETED",
                    "Completed: " + task.getTitle(), "For date " + targetDate);
            if (!wasAlreadyCompleted) {
                int nextXp = (user.getXpPoints() != null ? user.getXpPoints() : 0) + 15;
                user.setXpPoints(nextXp);
                user.setLevelNum(Math.max(1, (nextXp / 250) + 1));
                user.setLastActiveAt(LocalDateTime.now());
                userRepository.save(user);
                outboxProcessor.enqueue("TASK_COMPLETED", task.getId(),
                        "{\"userId\":" + user.getId() + ",\"taskId\":" + task.getId() + "}");
                productEventService.track(user.getId(), "TASK_COMPLETED", "WEB", null);
            }
        } else {
            if ("SKIPPED".equals(targetStatus)) {
                productEventService.track(user.getId(), "TASK_SKIPPED", "WEB", null);
            }
            completion.setCompletedAt(null);
        }
        completion = completionRepository.save(completion);

        if ("COMPLETED".equals(targetStatus)) {
            streakAndAchievementService.evaluateAndUnlock(user);
        }

        return toResponse(task, completion.getStatus(), completion.getCompletedAt(), targetDate);
    }

    public TaskResponse toResponse(ChallengeTask t, String status, LocalDateTime completedAt, LocalDate date) {
        TaskResponse dto = new TaskResponse();
        dto.setId(t.getId());
        dto.setChallengeId(t.getChallenge().getId());
        dto.setChallengeName(t.getChallenge().getName());
        dto.setTitle(t.getTitle());
        dto.setDescription(t.getDescription());
        dto.setCategory(t.getCategory());
        dto.setPriority(t.getPriority());
        dto.setScheduledDate(date);
        dto.setScheduledTime(t.getScheduledTime());
        dto.setReminderTime(t.getReminderTime());
        dto.setIsRecurring(t.getIsRecurring());
        dto.setRecurrenceType(t.getRecurrenceType());
        dto.setRecurrenceDays(t.getRecurrenceDays());
        dto.setStatus(status);
        dto.setCompletedAt(completedAt);
        return dto;
    }
}
