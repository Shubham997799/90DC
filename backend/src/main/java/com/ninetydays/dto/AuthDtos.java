package com.ninetydays.dto;

import javax.validation.constraints.Email;
import javax.validation.constraints.NotBlank;
import javax.validation.constraints.Size;

public class AuthDtos {

    public static class RegisterRequest {
        @NotBlank(message = "Full name is required")
        @Size(min = 2, max = 120, message = "Full name must be between 2 and 120 characters")
        private String fullName;

        @NotBlank(message = "Email is required")
        @Email(message = "Invalid email format")
        private String email;

        @NotBlank(message = "Password is required")
        @Size(min = 6, max = 100, message = "Password must be at least 6 characters")
        private String password;

        @NotBlank(message = "Confirm password is required")
        private String confirmPassword;

        public String getFullName() { return fullName; }
        public void setFullName(String fullName) { this.fullName = fullName; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
        public String getConfirmPassword() { return confirmPassword; }
        public void setConfirmPassword(String confirmPassword) { this.confirmPassword = confirmPassword; }
    }

    public static class LoginRequest {
        @NotBlank(message = "Email is required")
        @Email(message = "Invalid email format")
        private String email;

        @NotBlank(message = "Password is required")
        private String password;

        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
    }

    public static class ForgotPasswordRequest {
        @NotBlank(message = "Email is required")
        @Email(message = "Invalid email format")
        private String email;

        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
    }

    public static class ResetPasswordRequest {
        @NotBlank(message = "Reset token is required")
        private String token;

        @NotBlank(message = "New password is required")
        @Size(min = 6, message = "Password must be at least 6 characters")
        private String newPassword;

        @NotBlank(message = "Confirm password is required")
        private String confirmPassword;

        public String getToken() { return token; }
        public void setToken(String token) { this.token = token; }
        public String getNewPassword() { return newPassword; }
        public void setNewPassword(String newPassword) { this.newPassword = newPassword; }
        public String getConfirmPassword() { return confirmPassword; }
        public void setConfirmPassword(String confirmPassword) { this.confirmPassword = confirmPassword; }
    }

    public static class UserSummaryDto {
        private Long id;
        private String fullName;
        private String username;
        private String email;
        private String avatarUrl;
        private String bio;
        private String themePreference;
        private String role;
        private Integer xpPoints;
        private Integer levelNum;
        private Boolean onboardingCompleted;
        private String planTier;
        private Boolean mfaEnabled;

        public UserSummaryDto(Long id, String fullName, String username, String email, String avatarUrl,
                              String bio, String themePreference, String role, Integer xpPoints,
                              Integer levelNum, Boolean onboardingCompleted, String planTier, Boolean mfaEnabled) {
            this.id = id;
            this.fullName = fullName;
            this.username = username;
            this.email = email;
            this.avatarUrl = avatarUrl;
            this.bio = bio;
            this.themePreference = themePreference;
            this.role = role;
            this.xpPoints = xpPoints;
            this.levelNum = levelNum;
            this.onboardingCompleted = onboardingCompleted;
            this.planTier = planTier;
            this.mfaEnabled = mfaEnabled;
        }

        public Long getId() { return id; }
        public String getFullName() { return fullName; }
        public String getUsername() { return username; }
        public String getEmail() { return email; }
        public String getAvatarUrl() { return avatarUrl; }
        public String getBio() { return bio; }
        public String getThemePreference() { return themePreference; }
        public String getRole() { return role; }
        public Integer getXpPoints() { return xpPoints; }
        public Integer getLevelNum() { return levelNum; }
        public Boolean getOnboardingCompleted() { return onboardingCompleted; }
        public String getPlanTier() { return planTier; }
        public Boolean getMfaEnabled() { return mfaEnabled; }
    }

    public static class AuthResponse {
        private String token;
        private String refreshToken;
        private UserSummaryDto user;
        private boolean verificationRequired;
        private Integer cooldownSeconds;
        private Integer remainingSeconds;
        private Integer retryAfterSeconds;
        private Boolean canResend;
        private String deliveryStatus;
        private String providerMessageId;
        private String emailMasked;

        public AuthResponse(String token, UserSummaryDto user) {
            this(token, user, false);
        }

        public AuthResponse(String token, UserSummaryDto user, boolean verificationRequired) {
            this.token = token;
            this.user = user;
            this.verificationRequired = verificationRequired;
        }

        public String getToken() { return token; }
        public String getRefreshToken() { return refreshToken; }
        public void setRefreshToken(String refreshToken) { this.refreshToken = refreshToken; }
        public UserSummaryDto getUser() { return user; }
        public boolean isVerificationRequired() { return verificationRequired; }
        public Integer getCooldownSeconds() { return cooldownSeconds; }
        public void setCooldownSeconds(Integer cooldownSeconds) { this.cooldownSeconds = cooldownSeconds; }
        public Integer getRemainingSeconds() { return remainingSeconds; }
        public void setRemainingSeconds(Integer remainingSeconds) { this.remainingSeconds = remainingSeconds; }
        public Integer getRetryAfterSeconds() { return retryAfterSeconds; }
        public void setRetryAfterSeconds(Integer retryAfterSeconds) { this.retryAfterSeconds = retryAfterSeconds; }
        public Boolean getCanResend() { return canResend; }
        public void setCanResend(Boolean canResend) { this.canResend = canResend; }
        public String getDeliveryStatus() { return deliveryStatus; }
        public void setDeliveryStatus(String deliveryStatus) { this.deliveryStatus = deliveryStatus; }
        public String getProviderMessageId() { return providerMessageId; }
        public void setProviderMessageId(String providerMessageId) { this.providerMessageId = providerMessageId; }
        public String getEmailMasked() { return emailMasked; }
        public void setEmailMasked(String emailMasked) { this.emailMasked = emailMasked; }
    }

    public static class GoogleAuthRequest {
        @NotBlank(message = "Google ID token is required")
        private String idToken;

        public String getIdToken() { return idToken; }
        public void setIdToken(String idToken) { this.idToken = idToken; }
    }
}
