package com.ninetydays.controller;

import com.ninetydays.dto.ApiResponse;
import com.ninetydays.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getProfile() {
        return ResponseEntity.ok(ApiResponse.ok(userService.getProfile()));
    }

    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<Map<String, Object>>> updateProfile(@RequestBody Map<String, String> request) {
        return ResponseEntity.ok(ApiResponse.ok("Profile updated", userService.updateProfile(request)));
    }

    @PutMapping("/change-password")
    public ResponseEntity<ApiResponse<Void>> changePassword(@RequestBody Map<String, String> request) {
        userService.changePassword(
                request.get("currentPassword"),
                request.get("newPassword"),
                request.get("confirmPassword")
        );
        return ResponseEntity.ok(ApiResponse.ok("Password updated successfully", null));
    }

    @PutMapping("/settings")
    public ResponseEntity<ApiResponse<Map<String, Object>>> updateSettings(@RequestBody Map<String, Object> request) {
        return ResponseEntity.ok(ApiResponse.ok("Settings saved", userService.updateSettings(request)));
    }
}
