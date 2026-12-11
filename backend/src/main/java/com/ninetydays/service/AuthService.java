package com.ninetydays.service;

import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import com.google.api.client.http.javanet.NetHttpTransport;
import com.google.api.client.json.gson.GsonFactory;
import com.ninetydays.dto.AuthDtos.*;
import com.ninetydays.entity.EmailVerificationToken;
import com.ninetydays.entity.Notification;
import com.ninetydays.entity.RefreshToken;
import com.ninetydays.entity.User;
import com.ninetydays.entity.UserSettings;
import com.ninetydays.exception.ApiException;
import com.ninetydays.repository.*;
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
import java.util.*;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final UserSettingsRepository settingsRepository;
    private final NotificationRepository notificationRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final AdminAuditLogRepository adminAuditLogRepository;
    private final EmailVerificationTokenRepository emailVerificationTokenRepository;
    private final EmailDeliveryLogRepository emailDeliveryLogRepository;
    private final ProductEventService productEventService;
    private final TransactionalEmailService transactionalEmailService;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtUtil jwtUtil;

    @Value("${app.google.client-id:}")
    private String googleClientId;

    @Value("${app.mail.verification-ttl-minutes:30}")
    private int verificationTtlMinutes;

    @Value("${app.mail.resend-cooldown-seconds:60}")
    private int resendCooldownSeconds;

    @Value("${app.jwt.refresh-expiration-days:90}")
    private int refreshExpirationDays;

    public AuthService(UserRepository userRepository,
                       UserSettingsRepository settingsRepository,
                       NotificationRepository notificationRepository,
                       RefreshTokenRepository refreshTokenRepository,
                       AdminAuditLogRepository adminAuditLogRepository,
                       EmailVerificationTokenRepository emailVerificationTokenRepository,
                       EmailDeliveryLogRepository emailDeliveryLogRepository,
                       ProductEventService productEventService,
                       TransactionalEmailService transactionalEmailService,
                       PasswordEncoder passwordEncoder,
                       AuthenticationManager authenticationManager,
                       JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.settingsRepository = settingsRepository;
        this.notificationRepository = notificationRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.adminAuditLogRepository = adminAuditLogRepository;
        this.emailVerificationTokenRepository = emailVerificationTokenRepository;
        this.emailDeliveryLogRepository = emailDeliveryLogRepository;
        this.productEventService = productEventService;
        this.transactionalEmailService = transactionalEmailService;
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
        user.setUsername(generateUniqueUsername(email.split("@")[0]));
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(req.getPassword()));
        user.setThemePreference("light");
        user.setRole("USER");
        user.setEmailVerified(false);
        user = userRepository.save(user);

        UserSettings settings = new UserSettings();
        settings.setUser(user);
        settingsRepository.save(settings);

        Notification welcome = new Notification();
        welcome.setUser(user);
        welcome.setTitle("Welcome to 90 DAYS!");
        welcome.setMessage("Verify your email and start your first 90-day challenge.");
        welcome.setType("SYSTEM");
        notificationRepository.save(welcome);

        TransactionalEmailService.EmailDispatchResult dispatch = issueAndSendVerificationToken(user);
        productEventService.track(user.getId(), "USER_REGISTERED", "WEB", null);
        AuthResponse resp = new AuthResponse(null, toSummary(user), true);
        resp.setCooldownSeconds(resendCooldownSeconds);
        resp.setRemainingSeconds("FAILED".equals(dispatch.status) ? 0 : resendCooldownSeconds);
        resp.setRetryAfterSeconds(resp.getRemainingSeconds());
        resp.setCanResend("FAILED".equals(dispatch.status));
        resp.setDeliveryStatus(dispatch.status);
        resp.setProviderMessageId(dispatch.providerMessageId);
        resp.setEmailMasked(dispatch.recipientMasked);
        return resp;
    }

    @Transactional
    public AuthResponse adminLogin(LoginRequest req, String ip) {
        String email = req.getEmail().trim().toLowerCase();
        Authentication auth = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(email, req.getPassword())
        );
        User user = (auth.getPrincipal() instanceof CustomUserPrincipal)
                ? ((CustomUserPrincipal) auth.getPrincipal()).getUser()
                : userRepository.findByEmail(email).orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid credentials"));

        String role = user.getRole() != null ? user.getRole().toUpperCase() : "USER";
        if ("USER".equals(role)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Administrator privileges required. Customer accounts must sign in at /login.");
        }
        if (Boolean.TRUE.equals(user.getIsSuspended())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "This administrator account is suspended.");
        }
        user.setLastActiveAt(LocalDateTime.now());
        userRepository.save(user);

        com.ninetydays.entity.AdminAuditLog audit = new com.ninetydays.entity.AdminAuditLog();
        audit.setAdminId(user.getId());
        audit.setAdminEmail(user.getEmail());
        audit.setAction("ADMIN_LOGIN");
        audit.setTargetType("USER");
        audit.setTargetId(String.valueOf(user.getId()));
        audit.setDetails("Role: " + role);
        audit.setIpAddress(ip);
        adminAuditLogRepository.save(audit);

        productEventService.track(user.getId(), "ADMIN_LOGIN", "ADMIN_PORTAL", null);
        return buildAuthenticatedResponse(user);
    }

    @Transactional
    public void logout(String rawRefreshToken) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof CustomUserPrincipal) {
            User current = ((CustomUserPrincipal) auth.getPrincipal()).getUser();
            refreshTokenRepository.deleteByUserId(current.getId());
        } else if (rawRefreshToken != null && !rawRefreshToken.trim().isEmpty()) {
            String hash = transactionalEmailService.hashToken(rawRefreshToken.trim());
            refreshTokenRepository.findByTokenHash(hash).ifPresent(rt -> {
                rt.setRevokedAt(LocalDateTime.now());
                refreshTokenRepository.save(rt);
            });
        }
    }

    @Transactional
    public AuthResponse refreshSession(String rawRefreshToken) {
        if (rawRefreshToken == null || rawRefreshToken.trim().isEmpty()) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Refresh token required");
        }
        String hash = transactionalEmailService.hashToken(rawRefreshToken.trim());
        RefreshToken rt = refreshTokenRepository.findByTokenHash(hash)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid refresh token"));
        LocalDateTime now = LocalDateTime.now();
        if (rt.getRevokedAt() != null || rt.getExpiresAt().isBefore(now)) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Session expired. Please sign in again.");
        }
        User user = rt.getUser();
        if (Boolean.TRUE.equals(user.getIsSuspended())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Your account has been suspended. Contact support.");
        }
        rt.setRevokedAt(now);
        refreshTokenRepository.save(rt);
        user.setLastActiveAt(now);
        userRepository.save(user);
        return buildAuthenticatedResponse(user);
    }

    private AuthResponse buildAuthenticatedResponse(User user) {
        String jwt = jwtUtil.generateToken(user.getId(), user.getEmail());
        String rawRefresh = transactionalEmailService.generateRawToken();
        RefreshToken rt = new RefreshToken();
        rt.setUser(user);
        rt.setTokenHash(transactionalEmailService.hashToken(rawRefresh));
        rt.setExpiresAt(LocalDateTime.now().plusDays(refreshExpirationDays));
        refreshTokenRepository.save(rt);

        AuthResponse resp = new AuthResponse(jwt, toSummary(user), false);
        resp.setRefreshToken(rawRefresh);
        return resp;
    }

    @Transactional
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
        if (Boolean.TRUE.equals(user.getIsSuspended())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Your account has been suspended. Contact support.");
        }
        String role = user.getRole() != null ? user.getRole().toUpperCase() : "USER";
        boolean isAdminAccount = !"USER".equals(role);
        if (!isAdminAccount && !Boolean.TRUE.equals(user.getEmailVerified())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "EMAIL_NOT_VERIFIED: Please verify your email address before signing in.");
        }
        user.setLastActiveAt(LocalDateTime.now());
        if (user.getUsername() == null || user.getUsername().isEmpty()) {
            user.setUsername(generateUniqueUsername(email.split("@")[0]));
        }
        userRepository.save(user);
        if (isAdminAccount) {
            com.ninetydays.entity.AdminAuditLog audit = new com.ninetydays.entity.AdminAuditLog();
            audit.setAdminId(user.getId());
            audit.setAdminEmail(user.getEmail());
            audit.setAction("ADMIN_LOGIN");
            audit.setTargetType("USER");
            audit.setTargetId(String.valueOf(user.getId()));
            audit.setDetails("Unified /login Role: " + role);
            adminAuditLogRepository.save(audit);
            productEventService.track(user.getId(), "ADMIN_LOGIN", "ADMIN_PORTAL", null);
        } else {
            productEventService.track(user.getId(), "USER_LOGIN", "WEB", null);
        }
        return buildAuthenticatedResponse(user);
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
            newUser.setEmailVerified(true);
            newUser.setEmailVerifiedAt(LocalDateTime.now());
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

        if (Boolean.TRUE.equals(user.getIsSuspended())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Your account has been suspended. Contact support.");
        }
        if (!Boolean.TRUE.equals(user.getEmailVerified())) {
            user.setEmailVerified(true);
            user.setEmailVerifiedAt(LocalDateTime.now());
        }
        user.setLastActiveAt(LocalDateTime.now());
        if (user.getUsername() == null || user.getUsername().isEmpty()) {
            user.setUsername(generateUniqueUsername(email.split("@")[0]));
        }
        userRepository.save(user);
        productEventService.track(user.getId(), "USER_LOGIN", "GOOGLE_OAUTH", null);
        return buildAuthenticatedResponse(user);
    }

    @Transactional
    public String forgotPassword(ForgotPasswordRequest req) {
        User user = userRepository.findByEmail(req.getEmail().trim().toLowerCase())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "No account found with that email"));
        String token = UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        user.setResetToken(token);
        user.setResetTokenExpiry(LocalDateTime.now().plusHours(1));
        userRepository.save(user);
        transactionalEmailService.sendPasswordResetEmail(user.getEmail(), token);
        return token;
    }

    @Transactional
    public AuthResponse verifyEmail(String rawToken) {
        if (rawToken == null || rawToken.trim().isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Verification token is required");
        }
        String hash = transactionalEmailService.hashToken(rawToken.trim());
        EmailVerificationToken evt = emailVerificationTokenRepository.findByTokenHash(hash)
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Invalid verification token"));
        if (evt.getConsumedAt() != null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "This verification link has already been used");
        }
        if (evt.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Verification link has expired. Please request a new one.");
        }
        evt.setConsumedAt(LocalDateTime.now());
        emailVerificationTokenRepository.save(evt);

        User user = evt.getUser();
        user.setEmailVerified(true);
        user.setEmailVerifiedAt(LocalDateTime.now());
        user.setLastActiveAt(LocalDateTime.now());
        userRepository.save(user);

        productEventService.track(user.getId(), "EMAIL_VERIFIED", "WEB", null);
        return buildAuthenticatedResponse(user);
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getVerificationStatus(String rawEmail) {
        Map<String, Object> status = new HashMap<>();
        if (rawEmail == null || rawEmail.trim().isEmpty()) {
            status.put("canResend", true);
            status.put("remainingSeconds", 0);
            status.put("retryAfterSeconds", 0);
            status.put("cooldownSeconds", resendCooldownSeconds);
            return status;
        }
        String email = rawEmail.trim().toLowerCase();
        status.put("emailMasked", transactionalEmailService.maskEmail(email));
        status.put("cooldownSeconds", resendCooldownSeconds);

        Optional<User> opt = userRepository.findByEmail(email);
        if (!opt.isPresent()) {
            status.put("emailVerified", false);
            status.put("canResend", true);
            status.put("remainingSeconds", 0);
            status.put("retryAfterSeconds", 0);
            status.put("deliveryStatus", "UNKNOWN");
            return status;
        }
        User user = opt.get();
        status.put("emailVerified", Boolean.TRUE.equals(user.getEmailVerified()));

        int remaining = computeRemainingCooldownSeconds(user.getId());
        status.put("remainingSeconds", remaining);
        status.put("retryAfterSeconds", remaining);
        status.put("canResend", remaining == 0);

        emailDeliveryLogRepository
                .findTopByRecipientEmailAndEmailTypeOrderByCreatedAtDesc(email, "EMAIL_VERIFICATION")
                .ifPresent(log -> {
                    status.put("deliveryStatus", log.getStatus());
                    status.put("providerMessageId", log.getProviderMessageId());
                    status.put("provider", log.getProvider());
                    status.put("failureReason", log.getErrorMessage());
                });
        return status;
    }

    @Transactional
    public Map<String, Object> resendVerification(String rawEmail) {
        Map<String, Object> res = new HashMap<>();
        res.put("cooldownSeconds", resendCooldownSeconds);
        if (rawEmail == null || rawEmail.trim().isEmpty()) {
            res.put("canResend", true);
            res.put("remainingSeconds", 0);
            res.put("retryAfterSeconds", 0);
            res.put("deliveryStatus", "IGNORED");
            return res;
        }
        String email = rawEmail.trim().toLowerCase();
        res.put("emailMasked", transactionalEmailService.maskEmail(email));
        Optional<User> opt = userRepository.findByEmail(email);
        if (!opt.isPresent()) {
            res.put("canResend", false);
            res.put("remainingSeconds", resendCooldownSeconds);
            res.put("retryAfterSeconds", resendCooldownSeconds);
            res.put("deliveryStatus", "QUEUED");
            return res;
        }
        User user = opt.get();
        if (Boolean.TRUE.equals(user.getEmailVerified())) {
            res.put("emailVerified", true);
            res.put("canResend", false);
            res.put("remainingSeconds", 0);
            res.put("retryAfterSeconds", 0);
            res.put("deliveryStatus", "DELIVERED");
            return res;
        }

        int remaining = computeRemainingCooldownSeconds(user.getId());
        if (remaining > 0) {
            Map<String, Object> errData = new HashMap<>();
            errData.put("canResend", false);
            errData.put("remainingSeconds", remaining);
            errData.put("retryAfterSeconds", remaining);
            errData.put("cooldownSeconds", resendCooldownSeconds);
            errData.put("emailMasked", transactionalEmailService.maskEmail(email));
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS,
                    "Please wait " + remaining + " seconds before requesting another verification email.", errData);
        }

        TransactionalEmailService.EmailDispatchResult dispatch = issueAndSendVerificationToken(user);
        int nextCooldown = "FAILED".equals(dispatch.status) ? 0 : resendCooldownSeconds;
        res.put("canResend", nextCooldown == 0);
        res.put("remainingSeconds", nextCooldown);
        res.put("retryAfterSeconds", nextCooldown);
        res.put("deliveryStatus", dispatch.status);
        res.put("providerMessageId", dispatch.providerMessageId);
        res.put("failureReason", dispatch.errorMessage);
        return res;
    }

    private int computeRemainingCooldownSeconds(Long userId) {
        return emailVerificationTokenRepository.findTopByUserIdOrderByCreatedAtDesc(userId)
                .map(last -> {
                    LocalDateTime allowedAt = last.getCreatedAt().plusSeconds(resendCooldownSeconds);
                    LocalDateTime now = LocalDateTime.now();
                    if (allowedAt.isAfter(now)) {
                        long secs = java.time.Duration.between(now, allowedAt).getSeconds();
                        return (int) Math.max(1, secs);
                    }
                    return 0;
                })
                .orElse(0);
    }

    private TransactionalEmailService.EmailDispatchResult issueAndSendVerificationToken(User user) {
        String rawToken = transactionalEmailService.generateRawToken();
        EmailVerificationToken evt = new EmailVerificationToken();
        evt.setUser(user);
        evt.setTokenHash(transactionalEmailService.hashToken(rawToken));
        evt.setExpiresAt(LocalDateTime.now().plusMinutes(verificationTtlMinutes));
        emailVerificationTokenRepository.save(evt);
        return transactionalEmailService.sendVerificationEmail(user.getEmail(), user.getFullName(), rawToken, verificationTtlMinutes);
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

    private String generateUniqueUsername(String base) {
        String clean = base.replaceAll("[^a-zA-Z0-9_]", "").toLowerCase();
        if (clean.length() < 3) clean = "user";
        if (clean.length() > 20) clean = clean.substring(0, 20);
        String candidate = clean;
        int suffix = 1;
        while (userRepository.existsByUsernameIgnoreCase(candidate)) {
            candidate = clean + suffix++;
        }
        return candidate;
    }

    public UserSummaryDto toSummary(User u) {
        return new UserSummaryDto(
                u.getId(), u.getFullName(), u.getUsername(), u.getEmail(), u.getAvatarUrl(),
                u.getBio(), u.getThemePreference(), u.getRole(), u.getXpPoints(),
                u.getLevelNum(), u.getOnboardingCompleted(), u.getPlanTier(), u.getMfaEnabled()
        );
    }
}
