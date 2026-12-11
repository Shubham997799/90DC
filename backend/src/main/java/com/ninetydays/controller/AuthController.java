package com.ninetydays.controller;

import com.ninetydays.dto.ApiResponse;
import com.ninetydays.dto.AuthDtos.*;
import com.ninetydays.service.AuthService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.util.Collections;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<AuthResponse>> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Account created successfully", authService.register(request)));
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthResponse>> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Login successful", authService.login(request)));
    }

    @PostMapping("/admin/login")
    public ResponseEntity<ApiResponse<AuthResponse>> adminLogin(@Valid @RequestBody LoginRequest request,
                                                                javax.servlet.http.HttpServletRequest httpReq) {
        return ResponseEntity.ok(ApiResponse.ok("Admin login successful",
                authService.adminLogin(request, httpReq.getRemoteAddr())));
    }

    @PostMapping("/logout")
    public ResponseEntity<ApiResponse<Void>> logout(@RequestBody(required = false) Map<String, String> body) {
        authService.logout(body != null ? body.get("refreshToken") : null);
        return ResponseEntity.ok(ApiResponse.ok("Signed out successfully", null));
    }

    @PostMapping("/refresh")
    public ResponseEntity<ApiResponse<AuthResponse>> refresh(@RequestBody Map<String, String> body) {
        return ResponseEntity.ok(ApiResponse.ok("Session refreshed",
                authService.refreshSession(body != null ? body.get("refreshToken") : null)));
    }

    @PostMapping("/google")
    public ResponseEntity<ApiResponse<AuthResponse>> googleLogin(@Valid @RequestBody GoogleAuthRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Google sign-in successful", authService.googleLogin(request)));
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<ApiResponse<Map<String, String>>> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        String token = authService.forgotPassword(request);
        return ResponseEntity.ok(ApiResponse.ok(
                "Password reset token generated. Use this code to reset your password.",
                Collections.singletonMap("resetToken", token)
        ));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<ApiResponse<Void>> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        authService.resetPassword(request);
        return ResponseEntity.ok(ApiResponse.ok("Password reset successfully", null));
    }

    @GetMapping("/verify-email")
    public ResponseEntity<ApiResponse<AuthResponse>> verifyEmailGet(@RequestParam String token) {
        return ResponseEntity.ok(ApiResponse.ok("Email verified successfully", authService.verifyEmail(token)));
    }

    @PostMapping("/verify-email")
    public ResponseEntity<ApiResponse<AuthResponse>> verifyEmailPost(@RequestBody Map<String, String> body) {
        return ResponseEntity.ok(ApiResponse.ok("Email verified successfully", authService.verifyEmail(body.get("token"))));
    }

    @GetMapping("/verification-status")
    public ResponseEntity<ApiResponse<Map<String, Object>>> verificationStatus(@RequestParam String email) {
        return ResponseEntity.ok(ApiResponse.ok(authService.getVerificationStatus(email)));
    }

    @PostMapping("/resend-verification")
    public ResponseEntity<ApiResponse<Map<String, Object>>> resendVerification(@RequestBody Map<String, String> body) {
        Map<String, Object> result = authService.resendVerification(body.get("email"));
        String status = String.valueOf(result.getOrDefault("deliveryStatus", "QUEUED"));
        String msg = "FAILED".equals(status)
                ? "We couldn't send your verification email. Please try again."
                : "Your verification email has been submitted. Check your inbox and other mail folders.";
        return ResponseEntity.ok(ApiResponse.ok(msg, result));
    }
}
