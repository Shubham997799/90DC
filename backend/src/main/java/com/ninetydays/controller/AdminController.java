package com.ninetydays.controller;

import com.ninetydays.dto.ApiResponse;
import com.ninetydays.entity.AdminAuditLog;
import com.ninetydays.entity.GlobalConfig;
import com.ninetydays.entity.ModerationReport;
import com.ninetydays.service.AdminService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import javax.servlet.http.HttpServletRequest;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN','SUPPORT','ANALYST')")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/overview")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getOverview(@RequestParam(defaultValue = "30") int days) {
        return ResponseEntity.ok(ApiResponse.ok(adminService.getBusinessOverview(days)));
    }

    @GetMapping("/users")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getUsers(
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.ok(adminService.getUsers(q, page, size)));
    }

    @PatchMapping("/users/{id}/suspend")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN','SUPPORT')")
    public ResponseEntity<ApiResponse<Void>> toggleSuspend(@PathVariable Long id,
                                                           @RequestBody Map<String, Boolean> body,
                                                           HttpServletRequest request) {
        adminService.toggleSuspendUser(id, Boolean.TRUE.equals(body.get("suspend")), request.getRemoteAddr());
        return ResponseEntity.ok(ApiResponse.ok("User status updated", null));
    }

    @PatchMapping("/users/{id}/role")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<Void>> updateRole(@PathVariable Long id,
                                                        @RequestBody Map<String, String> body,
                                                        HttpServletRequest request) {
        adminService.updateUserRole(id, body.get("role"), request.getRemoteAddr());
        return ResponseEntity.ok(ApiResponse.ok("Role updated", null));
    }

    @GetMapping("/challenges")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getChallenges() {
        return ResponseEntity.ok(ApiResponse.ok(adminService.getAllChallenges()));
    }

    @GetMapping("/reports")
    public ResponseEntity<ApiResponse<List<ModerationReport>>> getReports() {
        return ResponseEntity.ok(ApiResponse.ok(adminService.getReports()));
    }

    @PatchMapping("/reports/{id}/resolve")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN','SUPPORT')")
    public ResponseEntity<ApiResponse<Void>> resolveReport(@PathVariable Long id,
                                                           @RequestBody Map<String, String> body,
                                                           HttpServletRequest request) {
        adminService.resolveReport(id, body.getOrDefault("note", "Resolved"), request.getRemoteAddr());
        return ResponseEntity.ok(ApiResponse.ok("Report resolved", null));
    }

    @GetMapping("/audit-logs")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN')")
    public ResponseEntity<ApiResponse<List<AdminAuditLog>>> getAuditLogs() {
        return ResponseEntity.ok(ApiResponse.ok(adminService.getAuditLogs()));
    }

    @GetMapping("/configs")
    public ResponseEntity<ApiResponse<List<GlobalConfig>>> getConfigs() {
        return ResponseEntity.ok(ApiResponse.ok(adminService.getGlobalConfigs()));
    }

    @PutMapping("/configs")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN')")
    public ResponseEntity<ApiResponse<GlobalConfig>> updateConfig(@RequestBody Map<String, String> body,
                                                                  HttpServletRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Configuration updated",
                adminService.updateGlobalConfig(body.get("key"), body.get("value"), request.getRemoteAddr())));
    }

    @GetMapping("/badges")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getBadges() {
        return ResponseEntity.ok(ApiResponse.ok(adminService.getBadges()));
    }

    @PostMapping("/badges")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN')")
    public ResponseEntity<ApiResponse<Object>> createBadge(@RequestBody Map<String, Object> body,
                                                           HttpServletRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Badge created", adminService.createBadge(body, request.getRemoteAddr())));
    }

    @PatchMapping("/badges/{id}/publish")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN')")
    public ResponseEntity<ApiResponse<Void>> toggleBadgePublish(@PathVariable Long id,
                                                                @RequestBody Map<String, Boolean> body,
                                                                HttpServletRequest request) {
        adminService.toggleBadgePublish(id, Boolean.TRUE.equals(body.get("publish")), request.getRemoteAddr());
        return ResponseEntity.ok(ApiResponse.ok("Badge visibility updated", null));
    }

    @GetMapping("/templates")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getTemplates() {
        return ResponseEntity.ok(ApiResponse.ok(adminService.getAllTemplates()));
    }

    @PostMapping("/templates")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> createTemplate(@RequestBody Map<String, Object> body,
                                                                           HttpServletRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Template created", adminService.createTemplate(body, request.getRemoteAddr())));
    }

    @PatchMapping("/templates/{id}/publish")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN')")
    public ResponseEntity<ApiResponse<Void>> toggleTemplatePublish(@PathVariable Long id,
                                                                   @RequestBody Map<String, Boolean> body,
                                                                   HttpServletRequest request) {
        adminService.toggleTemplatePublish(id, Boolean.TRUE.equals(body.get("publish")), request.getRemoteAddr());
        return ResponseEntity.ok(ApiResponse.ok("Template visibility updated", null));
    }

    @PostMapping("/announcements")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN')")
    public ResponseEntity<ApiResponse<Map<String, Integer>>> broadcastAnnouncement(@RequestBody Map<String, String> body,
                                                                                   HttpServletRequest request) {
        int sent = adminService.broadcastAnnouncement(body.get("title"), body.get("message"), request.getRemoteAddr());
        return ResponseEntity.ok(ApiResponse.ok("Announcement sent", java.util.Collections.singletonMap("recipients", sent)));
    }

    @GetMapping("/email-diagnostics")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getEmailDiagnostics() {
        return ResponseEntity.ok(ApiResponse.ok(adminService.getEmailDiagnostics()));
    }

    @GetMapping("/export/users.csv")
    public ResponseEntity<String> exportCsv() {
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=90dc-users.csv")
                .contentType(MediaType.parseMediaType("text/csv"))
                .body(adminService.exportUsersCsv());
    }
}
