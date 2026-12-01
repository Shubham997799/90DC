package com.ninetydays.controller;

import com.ninetydays.dto.ApiResponse;
import com.ninetydays.entity.Notification;
import com.ninetydays.entity.User;
import com.ninetydays.exception.ResourceNotFoundException;
import com.ninetydays.repository.NotificationRepository;
import com.ninetydays.service.AuthService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationRepository notificationRepository;
    private final AuthService authService;

    public NotificationController(NotificationRepository notificationRepository, AuthService authService) {
        this.notificationRepository = notificationRepository;
        this.authService = authService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<Map<String, Object>>> getAll() {
        User user = authService.getCurrentUser();
        List<Map<String, Object>> items = notificationRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream().map(this::toMap).collect(Collectors.toList());
        long unreadCount = notificationRepository.countByUserIdAndIsReadFalse(user.getId());
        Map<String, Object> result = new HashMap<>();
        result.put("notifications", items);
        result.put("unreadCount", unreadCount);
        return ResponseEntity.ok(ApiResponse.ok(result));
    }

    @GetMapping("/unread-count")
    public ResponseEntity<ApiResponse<Map<String, Long>>> getUnreadCount() {
        User user = authService.getCurrentUser();
        long unreadCount = notificationRepository.countByUserIdAndIsReadFalse(user.getId());
        return ResponseEntity.ok(ApiResponse.ok(Collections.singletonMap("unreadCount", unreadCount)));
    }

    @PatchMapping("/{id}/read")
    public ResponseEntity<ApiResponse<Map<String, Object>>> markRead(@PathVariable Long id) {
        User user = authService.getCurrentUser();
        Notification n = notificationRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found"));
        n.setIsRead(true);
        notificationRepository.save(n);
        return ResponseEntity.ok(ApiResponse.ok("Marked as read", toMap(n)));
    }

    @PatchMapping("/read-all")
    public ResponseEntity<ApiResponse<Void>> markAllRead() {
        User user = authService.getCurrentUser();
        List<Notification> list = notificationRepository.findByUserIdOrderByCreatedAtDesc(user.getId());
        for (Notification n : list) {
            if (!Boolean.TRUE.equals(n.getIsRead())) {
                n.setIsRead(true);
            }
        }
        notificationRepository.saveAll(list);
        return ResponseEntity.ok(ApiResponse.ok("All notifications marked as read", null));
    }

    private Map<String, Object> toMap(Notification n) {
        Map<String, Object> m = new HashMap<>();
        m.put("id", n.getId());
        m.put("title", n.getTitle());
        m.put("message", n.getMessage());
        m.put("type", n.getType());
        m.put("isRead", n.getIsRead());
        m.put("createdAt", n.getCreatedAt());
        return m;
    }
}
