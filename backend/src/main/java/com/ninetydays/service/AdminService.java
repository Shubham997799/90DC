package com.ninetydays.service;

import com.ninetydays.entity.*;
import com.ninetydays.exception.ApiException;
import com.ninetydays.exception.ResourceNotFoundException;
import com.ninetydays.repository.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final ChallengeRepository challengeRepository;
    private final ChallengeTaskRepository taskRepository;
    private final TaskCompletionRepository completionRepository;
    private final FriendshipRepository friendshipRepository;
    private final ChallengeGroupRepository groupRepository;
    private final ModerationReportRepository reportRepository;
    private final AdminAuditLogRepository auditLogRepository;
    private final GlobalConfigRepository globalConfigRepository;
    private final AchievementDefinitionRepository achievementDefRepository;
    private final UserAchievementRepository userAchievementRepository;
    private final ProductEventRepository productEventRepository;
    private final NotificationRepository notificationRepository;
    private final ChallengeTemplateRepository templateRepository;
    private final ChallengeCategoryRepository categoryRepository;
    private final EmailDeliveryLogRepository emailDeliveryLogRepository;
    private final com.fasterxml.jackson.databind.ObjectMapper objectMapper = new com.fasterxml.jackson.databind.ObjectMapper();
    private final com.ninetydays.security.ApiMetricsFilter apiMetricsFilter;
    private final CacheService cacheService;
    private final AuthService authService;

    public AdminService(UserRepository userRepository,
                        ChallengeRepository challengeRepository,
                        ChallengeTaskRepository taskRepository,
                        TaskCompletionRepository completionRepository,
                        FriendshipRepository friendshipRepository,
                        ChallengeGroupRepository groupRepository,
                        ModerationReportRepository reportRepository,
                        AdminAuditLogRepository auditLogRepository,
                        GlobalConfigRepository globalConfigRepository,
                        AchievementDefinitionRepository achievementDefRepository,
                        UserAchievementRepository userAchievementRepository,
                        ProductEventRepository productEventRepository,
                        NotificationRepository notificationRepository,
                        ChallengeTemplateRepository templateRepository,
                        ChallengeCategoryRepository categoryRepository,
                        EmailDeliveryLogRepository emailDeliveryLogRepository,
                        com.ninetydays.security.ApiMetricsFilter apiMetricsFilter,
                        CacheService cacheService,
                        AuthService authService) {
        this.userRepository = userRepository;
        this.challengeRepository = challengeRepository;
        this.taskRepository = taskRepository;
        this.completionRepository = completionRepository;
        this.friendshipRepository = friendshipRepository;
        this.groupRepository = groupRepository;
        this.reportRepository = reportRepository;
        this.auditLogRepository = auditLogRepository;
        this.globalConfigRepository = globalConfigRepository;
        this.achievementDefRepository = achievementDefRepository;
        this.userAchievementRepository = userAchievementRepository;
        this.productEventRepository = productEventRepository;
        this.notificationRepository = notificationRepository;
        this.templateRepository = templateRepository;
        this.categoryRepository = categoryRepository;
        this.emailDeliveryLogRepository = emailDeliveryLogRepository;
        this.apiMetricsFilter = apiMetricsFilter;
        this.cacheService = cacheService;
        this.authService = authService;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getBusinessOverview(int days) {
        LocalDateTime now = LocalDateTime.now();
        long totalUsers = userRepository.count();
        long newUsersInRange = userRepository.countByCreatedAtAfter(now.minusDays(days));
        long dau = userRepository.countByLastActiveAtAfter(now.minusDays(1));
        long wau = userRepository.countByLastActiveAtAfter(now.minusDays(7));
        long mau = userRepository.countByLastActiveAtAfter(now.minusDays(30));

        List<Challenge> allChallenges = challengeRepository.findAll();
        long activeChallenges = allChallenges.stream().filter(c -> "ACTIVE".equals(c.getStatus())).count();
        long completedChallenges = allChallenges.stream().filter(c -> "COMPLETED".equals(c.getStatus())).count();
        long pausedOrArchived = allChallenges.stream().filter(c -> "PAUSED".equals(c.getStatus()) || "ARCHIVED".equals(c.getStatus())).count();

        long totalTasks = taskRepository.count();
        long totalCompletions = completionRepository.count();
        long totalFriendships = friendshipRepository.countByStatus("ACCEPTED");
        long totalGroups = groupRepository.count();
        long openReports = reportRepository.countByStatus("OPEN");

        double retentionRate = totalUsers > 0 ? Math.round((mau * 1000.0) / totalUsers) / 10.0 : 0.0;

        Map<String, Object> res = new HashMap<>();
        res.put("totalRegistrations", totalUsers);
        res.put("newRegistrationsInRange", newUsersInRange);
        res.put("dau", dau);
        res.put("wau", wau);
        res.put("mau", mau);
        res.put("retentionRatePct", retentionRate);
        res.put("totalChallengeEnrollments", allChallenges.size());
        res.put("activeChallenges", activeChallenges);
        res.put("completedChallenges", completedChallenges);
        res.put("abandonedOrPausedChallenges", pausedOrArchived);
        res.put("totalTasks", totalTasks);
        res.put("totalCompletions", totalCompletions);
        res.put("acceptedFriendships", totalFriendships);
        res.put("totalGroups", totalGroups);
        res.put("openReports", openReports);
        res.put("redisHealthy", cacheService.isRedisHealthy());
        res.put("apiMetrics", apiMetricsFilter.getSnapshot());
        res.put("totalBadges", achievementDefRepository.count());
        res.put("totalBadgesUnlocked", userAchievementRepository.count());

        Map<String, Long> categoryDistribution = allChallenges.stream()
                .collect(Collectors.groupingBy(c -> c.getCategory().getName(), Collectors.counting()));
        res.put("categoryDistribution", categoryDistribution);

        List<Map<String, Object>> eventBreakdown = productEventRepository.countByEventNameSince(now.minusDays(days))
                .stream()
                .map(row -> {
                    Map<String, Object> m = new HashMap<>();
                    m.put("eventName", row[0]);
                    m.put("count", row[1]);
                    return m;
                }).collect(Collectors.toList());
        res.put("productEvents", eventBreakdown);

        res.put("windowDays", days);
        return res;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getUsers(String q, int page, int size) {
        Page<User> userPage = userRepository.searchUsers(
                (q != null && !q.trim().isEmpty()) ? q.trim() : null,
                PageRequest.of(page, Math.min(size, 50), Sort.by(Sort.Direction.DESC, "createdAt"))
        );

        // Never expose passwordHash, mfaSecret, or resetToken
        List<Map<String, Object>> items = userPage.getContent().stream().map(u -> {
            Map<String, Object> m = new HashMap<>();
            m.put("id", u.getId());
            m.put("fullName", u.getFullName());
            m.put("username", u.getUsername());
            m.put("email", u.getEmail());
            m.put("role", u.getRole());
            m.put("planTier", u.getPlanTier());
            m.put("xpPoints", u.getXpPoints());
            m.put("levelNum", u.getLevelNum());
            m.put("isSuspended", u.getIsSuspended());
            m.put("lastActiveAt", u.getLastActiveAt());
            m.put("createdAt", u.getCreatedAt());
            return m;
        }).collect(Collectors.toList());

        Map<String, Object> res = new HashMap<>();
        res.put("users", items);
        res.put("totalElements", userPage.getTotalElements());
        res.put("totalPages", userPage.getTotalPages());
        return res;
    }

    @Transactional
    public void toggleSuspendUser(Long userId, boolean suspend, String ip) {
        User admin = authService.getCurrentUser();
        if (admin.getId().equals(userId)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Cannot suspend your own admin account");
        }
        User target = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        target.setIsSuspended(suspend);
        userRepository.save(target);
        recordAudit(admin, suspend ? "SUSPEND_USER" : "UNSUSPEND_USER", "USER", String.valueOf(userId),
                "Target: " + target.getEmail(), ip);
    }

    @Transactional
    public void updateUserRole(Long userId, String newRole, String ip) {
        User admin = authService.getCurrentUser();
        if (!"SUPER_ADMIN".equals(admin.getRole())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Only SUPER_ADMIN can modify roles");
        }
        List<String> allowed = Arrays.asList("USER", "ANALYST", "SUPPORT", "ADMIN", "SUPER_ADMIN");
        if (!allowed.contains(newRole.toUpperCase())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid role");
        }
        User target = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        target.setRole(newRole.toUpperCase());
        userRepository.save(target);
        recordAudit(admin, "UPDATE_ROLE", "USER", String.valueOf(userId),
                "Changed role to " + newRole.toUpperCase(), ip);
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getAllChallenges() {
        return challengeRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt")).stream()
                .limit(100)
                .map(c -> {
                    Map<String, Object> m = new HashMap<>();
                    m.put("id", c.getId());
                    m.put("name", c.getName());
                    m.put("categoryName", c.getCategory().getName());
                    m.put("status", c.getStatus());
                    m.put("startDate", c.getStartDate());
                    m.put("endDate", c.getEndDate());
                    m.put("ownerEmail", c.getUser().getEmail());
                    return m;
                }).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ModerationReport> getReports() {
        return reportRepository.findAllByOrderByCreatedAtDesc();
    }

    @Transactional
    public void resolveReport(Long reportId, String note, String ip) {
        User admin = authService.getCurrentUser();
        ModerationReport rep = reportRepository.findById(reportId)
                .orElseThrow(() -> new ResourceNotFoundException("Report not found"));
        rep.setStatus("RESOLVED");
        rep.setResolvedBy(admin.getId());
        rep.setResolutionNote(note);
        reportRepository.save(rep);
        recordAudit(admin, "RESOLVE_REPORT", "MODERATION_REPORT", String.valueOf(reportId), note, ip);
    }

    @Transactional(readOnly = true)
    public List<AdminAuditLog> getAuditLogs() {
        return auditLogRepository.findTop100ByOrderByCreatedAtDesc();
    }

    @Transactional(readOnly = true)
    public List<GlobalConfig> getGlobalConfigs() {
        return globalConfigRepository.findAll();
    }

    @Transactional
    public GlobalConfig updateGlobalConfig(String key, String value, String ip) {
        User admin = authService.getCurrentUser();
        GlobalConfig cfg = globalConfigRepository.findById(key)
                .orElseThrow(() -> new ResourceNotFoundException("Config key not found: " + key));
        cfg.setConfigValue(value);
        cfg = globalConfigRepository.save(cfg);
        recordAudit(admin, "UPDATE_CONFIG", "GLOBAL_CONFIG", key, "New value: " + value, ip);
        return cfg;
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getBadges() {
        return achievementDefRepository.findAll().stream().map(b -> {
            Map<String, Object> m = new HashMap<>();
            m.put("id", b.getId());
            m.put("code", b.getCode());
            m.put("title", b.getTitle());
            m.put("description", b.getDescription());
            m.put("icon", b.getIcon());
            m.put("badgeColor", b.getBadgeColor());
            m.put("requirementType", b.getRequirementType());
            m.put("requirementValue", b.getRequirementValue());
            m.put("isPublished", b.getIsPublished());
            m.put("unlockedCount", userAchievementRepository.countByAchievementId(b.getId()));
            return m;
        }).collect(Collectors.toList());
    }

    @Transactional
    public AchievementDefinition createBadge(Map<String, Object> req, String ip) {
        User admin = authService.getCurrentUser();
        AchievementDefinition b = new AchievementDefinition();
        b.setCode(String.valueOf(req.get("code")).trim().toUpperCase().replace(" ", "_"));
        b.setTitle(String.valueOf(req.get("title")).trim());
        b.setDescription(String.valueOf(req.get("description")).trim());
        b.setIcon(req.get("icon") != null ? String.valueOf(req.get("icon")) : "Award");
        b.setBadgeColor(req.get("badgeColor") != null ? String.valueOf(req.get("badgeColor")) : "#6366f1");
        b.setRequirementType(req.get("requirementType") != null ? String.valueOf(req.get("requirementType")) : "TASKS_COMPLETED");
        b.setRequirementValue(req.get("requirementValue") != null ? Integer.parseInt(String.valueOf(req.get("requirementValue"))) : 1);
        b.setIsPublished(req.get("isPublished") == null || Boolean.parseBoolean(String.valueOf(req.get("isPublished"))));
        b = achievementDefRepository.save(b);
        recordAudit(admin, "CREATE_BADGE", "BADGE", String.valueOf(b.getId()), b.getTitle(), ip);
        return b;
    }

    @Transactional
    public void toggleBadgePublish(Long id, boolean publish, String ip) {
        User admin = authService.getCurrentUser();
        AchievementDefinition b = achievementDefRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Badge not found"));
        b.setIsPublished(publish);
        achievementDefRepository.save(b);
        recordAudit(admin, publish ? "PUBLISH_BADGE" : "UNPUBLISH_BADGE", "BADGE", String.valueOf(id), b.getTitle(), ip);
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getAllTemplates() {
        return templateRepository.findAll().stream().map(t -> {
            Map<String, Object> m = new HashMap<>();
            m.put("id", t.getId());
            m.put("title", t.getTitle());
            m.put("description", t.getDescription());
            m.put("categoryId", t.getCategory().getId());
            m.put("categoryName", t.getCategory().getName());
            m.put("durationDays", t.getDurationDays());
            m.put("dailyTarget", t.getDailyTarget());
            m.put("icon", t.getIcon());
            m.put("difficulty", t.getDifficulty() != null ? t.getDifficulty() : "BEGINNER");
            m.put("scheduleHint", t.getScheduleHint());
            m.put("equipmentNeeded", t.getEquipmentNeeded());
            m.put("safetyGuidance", t.getSafetyGuidance());
            m.put("xpReward", t.getXpReward() != null ? t.getXpReward() : 250);
            m.put("isPublished", t.getIsPublished() == null || Boolean.TRUE.equals(t.getIsPublished()));
            return m;
        }).collect(Collectors.toList());
    }

    @Transactional
    public Map<String, Object> createTemplate(Map<String, Object> req, String ip) {
        User admin = authService.getCurrentUser();
        Long catId = req.get("categoryId") != null ? Long.parseLong(String.valueOf(req.get("categoryId"))) : 1L;
        ChallengeCategory cat = categoryRepository.findById(catId)
                .orElseGet(() -> categoryRepository.findAll().stream().findFirst()
                        .orElseThrow(() -> new ResourceNotFoundException("Category not found")));
        ChallengeTemplate t = new ChallengeTemplate();
        t.setTitle(String.valueOf(req.get("title")).trim());
        t.setDescription(req.get("description") != null ? String.valueOf(req.get("description")).trim() : "");
        t.setCategory(cat);
        t.setDurationDays(req.get("durationDays") != null ? Integer.parseInt(String.valueOf(req.get("durationDays"))) : 30);
        t.setDailyTarget(req.get("dailyTarget") != null ? Integer.parseInt(String.valueOf(req.get("dailyTarget"))) : 3);
        t.setIcon(req.get("icon") != null ? String.valueOf(req.get("icon")) : "Flame");
        t.setDifficulty(req.get("difficulty") != null ? String.valueOf(req.get("difficulty")) : "BEGINNER");
        t.setScheduleHint(req.get("scheduleHint") != null ? String.valueOf(req.get("scheduleHint")) : "Daily 20 mins");
        t.setEquipmentNeeded(req.get("equipmentNeeded") != null ? String.valueOf(req.get("equipmentNeeded")) : "None");
        t.setSafetyGuidance(req.get("safetyGuidance") != null ? String.valueOf(req.get("safetyGuidance"))
                : "Progress at your own pace and consult a healthcare professional if you have any medical conditions.");
        t.setXpReward(req.get("xpReward") != null ? Integer.parseInt(String.valueOf(req.get("xpReward"))) : 250);
        t.setIsPremium(false);
        t.setIsPublished(req.get("isPublished") == null || Boolean.parseBoolean(String.valueOf(req.get("isPublished"))));
        try {
            Object tasksObj = req.get("tasks");
            if (tasksObj instanceof List) {
                t.setTasksJson(objectMapper.writeValueAsString(tasksObj));
            } else {
                t.setTasksJson("[\"Daily core habit\"]");
            }
        } catch (Exception e) {
            t.setTasksJson("[\"Daily core habit\"]");
        }
        t = templateRepository.save(t);
        recordAudit(admin, "CREATE_TEMPLATE", "TEMPLATE", String.valueOf(t.getId()), t.getTitle(), ip);
        Map<String, Object> m = new HashMap<>();
        m.put("id", t.getId());
        m.put("title", t.getTitle());
        m.put("isPublished", t.getIsPublished());
        return m;
    }

    @Transactional
    public void toggleTemplatePublish(Long id, boolean publish, String ip) {
        User admin = authService.getCurrentUser();
        ChallengeTemplate t = templateRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Template not found"));
        t.setIsPublished(publish);
        templateRepository.save(t);
        recordAudit(admin, publish ? "PUBLISH_TEMPLATE" : "UNPUBLISH_TEMPLATE", "TEMPLATE", String.valueOf(id), t.getTitle(), ip);
    }

    @Transactional
    public int broadcastAnnouncement(String title, String message, String ip) {
        User admin = authService.getCurrentUser();
        List<User> users = userRepository.findAll();
        List<Notification> batch = new ArrayList<>();
        for (User u : users) {
            if ("USER".equals(u.getRole())) {
                Notification n = new Notification();
                n.setUser(u);
                n.setTitle(title);
                n.setMessage(message);
                n.setType("MILESTONE");
                batch.add(n);
            }
        }
        notificationRepository.saveAll(batch);
        recordAudit(admin, "BROADCAST_ANNOUNCEMENT", "NOTIFICATION", "ALL", title, ip);
        return batch.size();
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getEmailDiagnostics() {
        Map<String, Object> counts = new LinkedHashMap<>();
        for (String st : Arrays.asList("ACCEPTED", "SENT", "DELIVERED", "DELAYED", "BOUNCED", "SUPPRESSED", "FAILED", "DEV_CAPTURED")) {
            counts.put(st, emailDeliveryLogRepository.countByStatus(st));
        }
        List<Map<String, Object>> recent = emailDeliveryLogRepository.findTop30ByOrderByCreatedAtDesc().stream().map(l -> {
            Map<String, Object> m = new HashMap<>();
            m.put("eventId", l.getEventId());
            m.put("recipientMasked", l.getRecipientMasked() != null ? l.getRecipientMasked() : "***");
            m.put("emailType", l.getEmailType());
            m.put("provider", l.getProvider());
            m.put("status", l.getStatus());
            m.put("providerMessageId", l.getProviderMessageId());
            m.put("errorMessage", l.getErrorMessage());
            m.put("createdAt", l.getCreatedAt());
            return m;
        }).collect(Collectors.toList());

        Map<String, Object> res = new HashMap<>();
        res.put("countsByStatus", counts);
        res.put("recentLogs", recent);
        return res;
    }

    @Transactional(readOnly = true)
    public String exportUsersCsv() {
        StringBuilder sb = new StringBuilder("ID,FullName,Username,Email,Role,Plan,XP,Level,Suspended,CreatedAt\n");
        for (User u : userRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt"))) {
            sb.append(u.getId()).append(',')
              .append(escapeCsv(u.getFullName())).append(',')
              .append(escapeCsv(u.getUsername())).append(',')
              .append(escapeCsv(u.getEmail())).append(',')
              .append(u.getRole()).append(',')
              .append(u.getPlanTier()).append(',')
              .append(u.getXpPoints()).append(',')
              .append(u.getLevelNum()).append(',')
              .append(u.getIsSuspended()).append(',')
              .append(u.getCreatedAt()).append('\n');
        }
        return sb.toString();
    }

    private String escapeCsv(String v) {
        if (v == null) return "";
        return "\"" + v.replace("\"", "\"\"") + "\"";
    }

    private void recordAudit(User admin, String action, String targetType, String targetId, String details, String ip) {
        AdminAuditLog log = new AdminAuditLog();
        log.setAdminId(admin.getId());
        log.setAdminEmail(admin.getEmail());
        log.setAction(action);
        log.setTargetType(targetType);
        log.setTargetId(targetId);
        log.setDetails(details);
        log.setIpAddress(ip);
        auditLogRepository.save(log);
    }
}
