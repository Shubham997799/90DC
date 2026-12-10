package com.ninetydays.controller;

import com.ninetydays.dto.ApiResponse;
import com.ninetydays.service.WellnessService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.Map;

@RestController
@RequestMapping("/api/wellness")
public class WellnessController {

    private final WellnessService wellnessService;

    public WellnessController(WellnessService wellnessService) {
        this.wellnessService = wellnessService;
    }

    @GetMapping("/activities")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getActivities() {
        return ResponseEntity.ok(ApiResponse.ok(wellnessService.getActivityOverview()));
    }

    @PostMapping("/activities")
    public ResponseEntity<ApiResponse<Map<String, Object>>> logActivity(@RequestBody Map<String, Object> body) {
        return ResponseEntity.ok(ApiResponse.ok("Activity logged", wellnessService.logActivity(body)));
    }

    @GetMapping("/hydration")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getHydration() {
        return ResponseEntity.ok(ApiResponse.ok(wellnessService.getHydrationOverview()));
    }

    @PostMapping("/hydration")
    public ResponseEntity<ApiResponse<Map<String, Object>>> logHydration(
            @RequestBody Map<String, Object> body,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        int addMl = body.get("addMl") != null ? Integer.parseInt(String.valueOf(body.get("addMl"))) : 250;
        return ResponseEntity.ok(ApiResponse.ok("Hydration updated", wellnessService.logHydration(addMl, date)));
    }

    @GetMapping("/nutrition")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getNutrition(@RequestParam(required = false) String dietaryType) {
        return ResponseEntity.ok(ApiResponse.ok(wellnessService.getNutritionOverview(dietaryType)));
    }

    @PostMapping("/meals")
    public ResponseEntity<ApiResponse<Map<String, Object>>> logMeal(@RequestBody Map<String, Object> body) {
        return ResponseEntity.ok(ApiResponse.ok("Meal logged", wellnessService.logMeal(body)));
    }

    @GetMapping("/preferences")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getPreferences() {
        return ResponseEntity.ok(ApiResponse.ok(wellnessService.getPreferences()));
    }

    @PutMapping("/preferences")
    public ResponseEntity<ApiResponse<Map<String, Object>>> updatePreferences(@RequestBody Map<String, Object> body) {
        return ResponseEntity.ok(ApiResponse.ok("Preferences updated", wellnessService.updatePreferences(body)));
    }
}
