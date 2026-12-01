package com.ninetydays.service;

import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import com.google.api.client.http.javanet.NetHttpTransport;
import com.google.api.client.json.gson.GsonFactory;
import com.ninetydays.dto.AuthDtos.*;
import com.ninetydays.entity.Notification;
import com.ninetydays.entity.User;
import com.ninetydays.entity.UserSettings;
import com.ninetydays.exception.ApiException;
import com.ninetydays.repository.NotificationRepository;
import com.ninetydays.repository.UserRepository;
import com.ninetydays.repository.UserSettingsRepository;
import com.ninetydays.security.CustomUserPrincipal;
import com.ninetydays.security.JwtUtil;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Collections;
import java.util.UUID;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final UserSettingsRepository settingsRepository;
    private final NotificationRepository notificationRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtUtil jwtUtil;

    @Value("${app.google.client-id:}")
    private String googleClientId;

    public AuthService(UserRepository userRepository,
                       UserSettingsRepository settingsRepository,
                       NotificationRepository notificationRepository,
                       PasswordEncoder passwordEncoder,
                       AuthenticationManager authenticationManager,
                       JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.settingsRepository = settingsRepository;
        this.notificationRepository = notificationRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtUtil = jwtUtil;
    }

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        if (!req.getPassword().equals(req.getConfirmPassword())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Passwords do not match");
        }
        String email = req.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmail(email)) {
            throw new ApiException(HttpStatus.CONFLICT, "An account with this email already exists");
        }

        User user = new User();
        user.setFullName(req.getFullName().trim());
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(req.getPassword()));
        user.setThemePreference("light");
        user = userRepository.save(user);

        UserSettings settings = new UserSettings();
        settings.setUser(user);
        settingsRepository.save(settings);

        Notification welcome = new Notification();
        welcome.setUser(user);
        welcome.setTitle("Welcome to 90 DAYS!");
        welcome.setMessage("Start your first 90-day challenge and build unstoppable momentum.");
        welcome.setType("SYSTEM");
        notificationRepository.save(welcome);

        String token = jwtUtil.generateToken(user.getId(), user.getEmail());
        return new AuthResponse(token, toSummary(user));
    }

    public AuthResponse login(LoginRequest req) {
        String email = req.getEmail().trim().toLowerCase();
        Authentication auth = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(email, req.getPassword())
        );
        User user;
        if (auth.getPrincipal() instanceof CustomUserPrincipal) {
            user = ((CustomUserPrincipal) auth.getPrincipal()).getUser();
        } else {
            user = userRepository.findByEmail(email)
                    .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid credentials"));
        }
        String token = jwtUtil.generateToken(user.getId(), user.getEmail());
        return new AuthResponse(token, toSummary(user));
    }

    @Transactional
    public AuthResponse googleLogin(GoogleAuthRequest req) {
        if (googleClientId == null || googleClientId.trim().isEmpty()) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "Google Sign-In is not configured on the server (GOOGLE_CLIENT_ID missing)");
        }
        GoogleIdToken idToken;
        try {
            GoogleIdTokenVerifier verifier = new GoogleIdTokenVerifier.Builder(new NetHttpTransport(), GsonFactory.getDefaultInstance())
                    .setAudience(Collections.singletonList(googleClientId.trim()))
                    .build();
            idToken = verifier.verify(req.getIdToken());
        } catch (Exception e) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Failed to verify Google ID token");
        }
        if (idToken == null) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid or expired Google ID token");
        }

        GoogleIdToken.Payload payload = idToken.getPayload();
        if (!Boolean.TRUE.equals(payload.getEmailVerified())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Google email is not verified");
        }

        String email = payload.getEmail().trim().toLowerCase();
        String name = payload.get("name") != null ? String.valueOf(payload.get("name")) : email.split("@")[0];
        String picture = payload.get("picture") != null ? String.valueOf(payload.get("picture")) : null;

        User user = userRepository.findByEmail(email).orElseGet(() -> {
            User newUser = new User();
            newUser.setFullName(name);
            newUser.setEmail(email);
            newUser.setAvatarUrl(picture);
            newUser.setPasswordHash(passwordEncoder.encode(UUID.randomUUID().toString()));
            newUser.setThemePreference("light");
            newUser = userRepository.save(newUser);

            UserSettings settings = new UserSettings();
            settings.setUser(newUser);
            settingsRepository.save(settings);

            Notification welcome = new Notification();
            welcome.setUser(newUser);
            welcome.setTitle("Welcome to 90 DAYS!");
            welcome.setMessage("Start your first 90-day challenge and build unstoppable momentum.");
            welcome.setType("SYSTEM");
            notificationRepository.save(welcome);
            return newUser;
        });

        if ((user.getAvatarUrl() == null || user.getAvatarUrl().isEmpty()) && picture != null) {
            user.setAvatarUrl(picture);
            userRepository.save(user);
        }

        String token = jwtUtil.generateToken(user.getId(), user.getEmail());
        return new AuthResponse(token, toSummary(user));
    }

    @Transactional
    public String forgotPassword(ForgotPasswordRequest req) {
        User user = userRepository.findByEmail(req.getEmail().trim().toLowerCase())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "No account found with that email"));
        String token = UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        user.setResetToken(token);
        user.setResetTokenExpiry(LocalDateTime.now().plusHours(1));
        userRepository.save(user);
        return token;
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest req) {
        if (!req.getNewPassword().equals(req.getConfirmPassword())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Passwords do not match");
        }
        User user = userRepository.findByResetToken(req.getToken().trim())
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Invalid or expired reset token"));
        if (user.getResetTokenExpiry() == null || user.getResetTokenExpiry().isBefore(LocalDateTime.now())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Reset token has expired");
        }
        user.setPasswordHash(passwordEncoder.encode(req.getNewPassword()));
        user.setResetToken(null);
        user.setResetTokenExpiry(null);
        userRepository.save(user);
    }

    public User getCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof CustomUserPrincipal) {
            return ((CustomUserPrincipal) auth.getPrincipal()).getUser();
        }
        String email = auth != null ? auth.getName() : "";
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Authenticated user not found"));
    }

    public UserSummaryDto toSummary(User u) {
        return new UserSummaryDto(u.getId(), u.getFullName(), u.getEmail(), u.getAvatarUrl(), u.getBio(), u.getThemePreference());
    }
}
