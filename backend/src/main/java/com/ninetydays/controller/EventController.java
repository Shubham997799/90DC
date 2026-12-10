package com.ninetydays.controller;

import com.ninetydays.dto.ApiResponse;
import com.ninetydays.entity.User;
import com.ninetydays.service.AuthService;
import com.ninetydays.service.ProductEventService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/events")
public class EventController {

    private final ProductEventService eventService;
    private final AuthService authService;

    public EventController(ProductEventService eventService, AuthService authService) {
        this.eventService = eventService;
        this.authService = authService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<Void>> trackEvent(@RequestBody Map<String, String> body) {
        User user = authService.getCurrentUser();
        eventService.track(
                user.getId(),
                body.get("eventName"),
                body.getOrDefault("source", "WEB"),
                body.get("metadata")
        );
        return ResponseEntity.ok(ApiResponse.ok("Tracked", null));
    }
}
