package com.ninetydays.controller;

import com.ninetydays.dto.AnalyticsDtos.*;
import com.ninetydays.dto.ApiResponse;
import com.ninetydays.entity.User;
import com.ninetydays.service.AnalyticsService;
import com.ninetydays.service.AuthService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/analytics")
public class AnalyticsController {

    private final AnalyticsService analyticsService;
    private final AuthService authService;

    public AnalyticsController(AnalyticsService analyticsService, AuthService authService) {
        this.analyticsService = analyticsService;
        this.authService = authService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<DashboardDto>> getDashboard() {
        return ResponseEntity.ok(ApiResponse.ok(analyticsService.getDashboard()));
    }

    @GetMapping("/report")
    public ResponseEntity<ApiResponse<AnalyticsReportDto>> getReport(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false) Long challengeId) {
        return ResponseEntity.ok(ApiResponse.ok(analyticsService.getReport(startDate, endDate, challengeId)));
    }

    @GetMapping("/achievements")
    public ResponseEntity<ApiResponse<List<AchievementDto>>> getAchievements() {
        User user = authService.getCurrentUser();
        return ResponseEntity.ok(ApiResponse.ok(analyticsService.getAchievementsForUser(user.getId())));
    }
}
