package com.ninetydays.service;

import com.ninetydays.dto.CalendarDtos.*;
import com.ninetydays.dto.TaskDtos.TaskResponse;
import com.ninetydays.entity.*;
import com.ninetydays.exception.ResourceNotFoundException;
import com.ninetydays.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class CalendarService {

    private final ChallengeRepository challengeRepository;
    private final ChallengeDayRepository challengeDayRepository;
    private final ChallengeTaskRepository taskRepository;
    private final TaskCompletionRepository completionRepository;
    private final AuthService authService;
    private final TaskService taskService;
    private final ProductEventService productEventService;

    public CalendarService(ChallengeRepository challengeRepository,
                           ChallengeDayRepository challengeDayRepository,
                           ChallengeTaskRepository taskRepository,
                           TaskCompletionRepository completionRepository,
                           AuthService authService,
                           TaskService taskService,
                           ProductEventService productEventService) {
        this.challengeRepository = challengeRepository;
        this.challengeDayRepository = challengeDayRepository;
        this.taskRepository = taskRepository;
        this.completionRepository = completionRepository;
        this.authService = authService;
        this.taskService = taskService;
        this.productEventService = productEventService;
    }

    public List<CalendarDaySummary> getChallengeCalendar(Long challengeId) {
        User user = authService.getCurrentUser();
        productEventService.track(user.getId(), "CALENDAR_VIEWED", "WEB", null);
        Challenge challenge = challengeRepository.findByIdAndUserId(challengeId, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Challenge not found"));

        List<ChallengeDay> days = challengeDayRepository.findByChallengeIdOrderByDayNumberAsc(challengeId);
        Map<Integer, ChallengeDay> dayMap = days.stream()
                .collect(Collectors.toMap(ChallengeDay::getDayNumber, d -> d, (a, b) -> a));

        List<ChallengeTask> tasks = taskRepository.findByChallengeIdAndUserIdAndIsActiveTrueOrderByCreatedAtAsc(
                challengeId, user.getId());
        List<TaskCompletion> completions = completionRepository.findByChallengeIdAndScheduledDateBetween(
                challengeId, challenge.getStartDate(), challenge.getEndDate());

        Map<LocalDate, Map<Long, TaskCompletion>> compByDate = new HashMap<>();
        for (TaskCompletion tc : completions) {
            compByDate.computeIfAbsent(tc.getScheduledDate(), k -> new HashMap<>())
                    .put(tc.getTask().getId(), tc);
        }

        LocalDate today = LocalDate.now();
        List<CalendarDaySummary> result = new ArrayList<>();

        for (int i = 1; i <= challenge.getDurationDays(); i++) {
            LocalDate date = challenge.getStartDate().plusDays(i - 1L);
            ChallengeDay dayEntity = dayMap.get(i);
            boolean isRestDay = dayEntity != null && Boolean.TRUE.equals(dayEntity.getIsRestDay());

            List<ChallengeTask> scheduled = tasks.stream()
                    .filter(t -> taskService.isTaskScheduledForDate(t, challenge, date))
                    .collect(Collectors.toList());
            int totalCount = scheduled.size();
            Map<Long, TaskCompletion> dayComps = compByDate.getOrDefault(date, Collections.emptyMap());
            int completedCount = (int) scheduled.stream()
                    .filter(t -> dayComps.containsKey(t.getId()) && "COMPLETED".equals(dayComps.get(t.getId()).getStatus()))
                    .count();

            double pct = totalCount > 0 ? Math.round((completedCount * 1000.0) / totalCount) / 10.0 : 0.0;
            String status = resolveDayStatus(date, today, isRestDay, totalCount, completedCount);

            CalendarDaySummary summary = new CalendarDaySummary();
            summary.setDayNumber(i);
            summary.setCalendarDate(date);
            summary.setStatus(status);
            summary.setIsRestDay(isRestDay);
            summary.setCompletedCount(completedCount);
            summary.setTotalCount(totalCount);
            summary.setCompletionPercentage(pct);
            summary.setNotes(dayEntity != null ? dayEntity.getNotes() : null);
            summary.setMood(dayEntity != null ? dayEntity.getMood() : null);
            result.add(summary);
        }
        return result;
    }

    public CalendarDayDetail getDayDetail(Long challengeId, int dayNumber) {
        User user = authService.getCurrentUser();
        Challenge challenge = challengeRepository.findByIdAndUserId(challengeId, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Challenge not found"));

        LocalDate date = challenge.getStartDate().plusDays(dayNumber - 1L);
        ChallengeDay dayEntity = challengeDayRepository.findByChallengeIdAndDayNumber(challengeId, dayNumber)
                .orElse(null);

        boolean isRestDay = dayEntity != null && Boolean.TRUE.equals(dayEntity.getIsRestDay());
        List<TaskResponse> tasks = taskService.getTasksForDate(date, challengeId);

        int totalCount = tasks.size();
        int completedCount = (int) tasks.stream().filter(t -> "COMPLETED".equals(t.getStatus())).count();
        double pct = totalCount > 0 ? Math.round((completedCount * 1000.0) / totalCount) / 10.0 : 0.0;
        String status = resolveDayStatus(date, LocalDate.now(), isRestDay, totalCount, completedCount);

        CalendarDayDetail detail = new CalendarDayDetail();
        detail.setDayNumber(dayNumber);
        detail.setCalendarDate(date);
        detail.setStatus(status);
        detail.setIsRestDay(isRestDay);
        detail.setCompletionPercentage(pct);
        detail.setNotes(dayEntity != null ? dayEntity.getNotes() : "");
        detail.setMood(dayEntity != null ? dayEntity.getMood() : "");
        detail.setTasks(tasks);
        return detail;
    }

    @Transactional
    public CalendarDayDetail updateDayDetail(Long challengeId, int dayNumber, UpdateDayRequest req) {
        User user = authService.getCurrentUser();
        Challenge challenge = challengeRepository.findByIdAndUserId(challengeId, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Challenge not found"));

        ChallengeDay day = challengeDayRepository.findByChallengeIdAndDayNumber(challengeId, dayNumber)
                .orElseGet(() -> {
                    ChallengeDay d = new ChallengeDay();
                    d.setChallenge(challenge);
                    d.setUser(user);
                    d.setDayNumber(dayNumber);
                    d.setCalendarDate(challenge.getStartDate().plusDays(dayNumber - 1L));
                    return d;
                });

        if (req.getIsRestDay() != null) day.setIsRestDay(req.getIsRestDay());
        if (req.getNotes() != null) day.setNotes(req.getNotes());
        if (req.getMood() != null) day.setMood(req.getMood());
        challengeDayRepository.save(day);

        return getDayDetail(challengeId, dayNumber);
    }

    private String resolveDayStatus(LocalDate date, LocalDate today, boolean isRestDay, int totalCount, int completedCount) {
        if (isRestDay) return "BLUE";
        if (date.isAfter(today)) return "GREY";
        if (totalCount == 0) return date.isBefore(today) ? "RED" : "GREY";
        if (completedCount >= totalCount) return "GREEN";
        if (completedCount > 0) return "YELLOW";
        return "RED";
    }
}
