package com.ninetydays.controller;

import com.ninetydays.dto.AnalyticsDtos.ActivityLogDto;
import com.ninetydays.dto.ApiResponse;
import com.ninetydays.entity.ActivityLog;
import com.ninetydays.entity.User;
import com.ninetydays.repository.ActivityLogRepository;
import com.ninetydays.service.AuthService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/activities")
public class ActivityLogController {

    private final ActivityLogRepository activityLogRepository;
    private final AuthService authService;

    public ActivityLogController(ActivityLogRepository activityLogRepository, AuthService authService) {
        this.activityLogRepository = activityLogRepository;
        this.authService = authService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<ActivityLogDto>>> getActivities(
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String q,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        User user = authService.getCurrentUser();
        List<ActivityLog> logs = activityLogRepository.findTop100ByUserIdOrderByCreatedAtDesc(user.getId());

        List<ActivityLogDto> filtered = logs.stream()
                .filter(l -> type == null || type.isEmpty() || "ALL".equalsIgnoreCase(type) || type.equalsIgnoreCase(l.getActivityType()))
                .filter(l -> q == null || q.isEmpty()
                        || l.getTitle().toLowerCase().contains(q.toLowerCase())
                        || (l.getDescription() != null && l.getDescription().toLowerCase().contains(q.toLowerCase())))
                .filter(l -> startDate == null || !l.getCreatedAt().toLocalDate().isBefore(startDate))
                .filter(l -> endDate == null || !l.getCreatedAt().toLocalDate().isAfter(endDate))
                .map(l -> new ActivityLogDto(l.getId(), l.getActivityType(), l.getTitle(), l.getDescription(), l.getCreatedAt()))
                .collect(Collectors.toList());

        return ResponseEntity.ok(ApiResponse.ok(filtered));
    }
}
