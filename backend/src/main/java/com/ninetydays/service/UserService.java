package com.ninetydays.service;

import com.ninetydays.dto.AnalyticsDtos.AchievementDto;
import com.ninetydays.entity.User;
import com.ninetydays.entity.UserSettings;
import com.ninetydays.exception.ApiException;
import com.ninetydays.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final UserSettingsRepository settingsRepository;
    private final ChallengeRepository challengeRepository;
    private final TaskCompletionRepository completionRepository;
    private final AuthService authService;
    private final StreakAndAchievementService streakService;
    private final AnalyticsService analyticsService;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository,
                       UserSettingsRepository settingsRepository,
                       ChallengeRepository challengeRepository,
                       TaskCompletionRepository completionRepository,
                       AuthService authService,
                       StreakAndAchievementService streakService,
                       AnalyticsService analyticsService,
                       PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.settingsRepository = settingsRepository;
        this.challengeRepository = challengeRepository;
        this.completionRepository = completionRepository;
        this.authService = authService;
        this.streakService = streakService;
        this.analyticsService = analyticsService;
        this.passwordEncoder = passwordEncoder;
    }

    public Map<String, Object> getProfile() {
        User user = authService.getCurrentUser();
        StreakAndAchievementService.StreakStats streaks = streakService.calculateStreaks(user.getId());
        long activeChallenges = challengeRepository.countByUserIdAndStatus(user.getId(), "ACTIVE");
        long completedChallenges = challengeRepository.countByUserIdAndStatus(user.getId(), "COMPLETED");
        long totalCompletedTasks = completionRepository.countByUserIdAndStatus(user.getId(), "COMPLETED");
        List<AchievementDto> achievements = analyticsService.getAchievementsForUser(user.getId());
        UserSettings settings = getOrCreateSettings(user);

        Map<String, Object> profile = new HashMap<>();
        profile.put("id", user.getId());
        profile.put("fullName", user.getFullName());
        profile.put("username", user.getUsername());
        profile.put("email", user.getEmail());
        profile.put("avatarUrl", user.getAvatarUrl());
        profile.put("bio", user.getBio());
        profile.put("themePreference", user.getThemePreference());
        profile.put("role", user.getRole());
        profile.put("xpPoints", user.getXpPoints());
        profile.put("levelNum", user.getLevelNum());
        profile.put("onboardingCompleted", user.getOnboardingCompleted());
        profile.put("planTier", user.getPlanTier());
        profile.put("createdAt", user.getCreatedAt());
        profile.put("activeChallenges", activeChallenges);
        profile.put("completedChallenges", completedChallenges);
        profile.put("totalCompletedTasks", totalCompletedTasks);
        profile.put("currentStreak", streaks.currentStreak);
        profile.put("longestStreak", streaks.longestStreak);
        profile.put("activeDaysCount", streaks.activeDaysCount);
        profile.put("achievements", achievements);
        profile.put("settings", toSettingsMap(settings));
        return profile;
    }

    @Transactional
    public Map<String, Object> updateProfile(Map<String, String> req) {
        User user = authService.getCurrentUser();
        if (req.containsKey("fullName") && req.get("fullName") != null && !req.get("fullName").trim().isEmpty()) {
            user.setFullName(req.get("fullName").trim());
        }
        if (req.containsKey("bio")) {
            user.setBio(req.get("bio"));
        }
        if (req.containsKey("avatarUrl")) {
            user.setAvatarUrl(req.get("avatarUrl"));
        }
        if (req.containsKey("themePreference") && req.get("themePreference") != null) {
            String theme = req.get("themePreference").toLowerCase();
            if ("light".equals(theme) || "dark".equals(theme)) {
                user.setThemePreference(theme);
            }
        }
        userRepository.save(user);
        return getProfile();
    }

    @Transactional
    public void changePassword(String currentPassword, String newPassword, String confirmPassword) {
        User user = authService.getCurrentUser();
        if (!passwordEncoder.matches(currentPassword, user.getPasswordHash())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Current password is incorrect");
        }
        if (newPassword == null || newPassword.length() < 6) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "New password must be at least 6 characters");
        }
        if (!newPassword.equals(confirmPassword)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "New passwords do not match");
        }
        user.setPasswordHash(passwordEncoder.encode(newPassword));
        userRepository.save(user);
    }

    @Transactional
    public Map<String, Object> updateSettings(Map<String, Object> req) {
        User user = authService.getCurrentUser();
        UserSettings settings = getOrCreateSettings(user);

        if (req.containsKey("dailyReminderEnabled")) settings.setDailyReminderEnabled(Boolean.valueOf(String.valueOf(req.get("dailyReminderEnabled"))));
        if (req.containsKey("dailyReminderTime")) settings.setDailyReminderTime(String.valueOf(req.get("dailyReminderTime")));
        if (req.containsKey("incompleteTaskAlerts")) settings.setIncompleteTaskAlerts(Boolean.valueOf(String.valueOf(req.get("incompleteTaskAlerts"))));
        if (req.containsKey("milestoneAlerts")) settings.setMilestoneAlerts(Boolean.valueOf(String.valueOf(req.get("milestoneAlerts"))));
        if (req.containsKey("streakAlerts")) settings.setStreakAlerts(Boolean.valueOf(String.valueOf(req.get("streakAlerts"))));
        if (req.containsKey("achievementAlerts")) settings.setAchievementAlerts(Boolean.valueOf(String.valueOf(req.get("achievementAlerts"))));
        if (req.containsKey("minTasksForStreak")) {
            int val = Integer.parseInt(String.valueOf(req.get("minTasksForStreak")));
            settings.setMinTasksForStreak(Math.max(1, val));
        }
        settingsRepository.save(settings);
        return toSettingsMap(settings);
    }

    @Transactional
    public void completeOnboarding() {
        User user = authService.getCurrentUser();
        user.setOnboardingCompleted(true);
        userRepository.save(user);
    }

    @Transactional(readOnly = true)
    public Map<String, Object> exportUserData() {
        Map<String, Object> export = getProfile();
        User user = authService.getCurrentUser();
        export.put("challengesCount", challengeRepository.findByUserIdOrderByCreatedAtDesc(user.getId()).size());
        export.put("exportedAt", LocalDateTime.now());
        return export;
    }

    @Transactional
    public void deleteCurrentAccount() {
        User user = authService.getCurrentUser();
        userRepository.delete(user);
    }

    private UserSettings getOrCreateSettings(User user) {
        return settingsRepository.findByUserId(user.getId()).orElseGet(() -> {
            UserSettings s = new UserSettings();
            s.setUser(user);
            return settingsRepository.save(s);
        });
    }

    private Map<String, Object> toSettingsMap(UserSettings s) {
        Map<String, Object> map = new HashMap<>();
        map.put("dailyReminderEnabled", s.getDailyReminderEnabled());
        map.put("dailyReminderTime", s.getDailyReminderTime());
        map.put("incompleteTaskAlerts", s.getIncompleteTaskAlerts());
        map.put("milestoneAlerts", s.getMilestoneAlerts());
        map.put("streakAlerts", s.getStreakAlerts());
        map.put("achievementAlerts", s.getAchievementAlerts());
        map.put("minTasksForStreak", s.getMinTasksForStreak());
        map.put("updatedAt", LocalDateTime.now());
        return map;
    }
}
