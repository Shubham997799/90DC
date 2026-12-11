package com.ninetydays.service;

import com.ninetydays.entity.*;
import com.ninetydays.exception.ApiException;
import com.ninetydays.exception.ResourceNotFoundException;
import com.ninetydays.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class SocialService {

    private final UserRepository userRepository;
    private final FriendshipRepository friendshipRepository;
    private final ChallengeGroupRepository groupRepository;
    private final GroupMembershipRepository membershipRepository;
    private final GroupChallengeRepository groupChallengeRepository;
    private final GroupCompletionRepository groupCompletionRepository;
    private final GroupMessageRepository groupMessageRepository;
    private final GroupReactionRepository groupReactionRepository;
    private final ChallengeCategoryRepository categoryRepository;
    private final ModerationReportRepository reportRepository;
    private final NotificationRepository notificationRepository;
    private final GroupInvitationRepository invitationRepository;
    private final AuthService authService;
    private final ProductEventService productEventService;
    private final TransactionalEmailService transactionalEmailService;

    @org.springframework.beans.factory.annotation.Value("${app.mail.friend-invite-ttl-hours:72}")
    private int friendInviteTtlHours;

    @org.springframework.beans.factory.annotation.Value("${app.mail.resend-cooldown-seconds:60}")
    private int resendCooldownSeconds;

    public SocialService(UserRepository userRepository,
                         FriendshipRepository friendshipRepository,
                         ChallengeGroupRepository groupRepository,
                         GroupMembershipRepository membershipRepository,
                         GroupChallengeRepository groupChallengeRepository,
                         GroupCompletionRepository groupCompletionRepository,
                         GroupMessageRepository groupMessageRepository,
                         GroupReactionRepository groupReactionRepository,
                         ChallengeCategoryRepository categoryRepository,
                         ModerationReportRepository reportRepository,
                         NotificationRepository notificationRepository,
                         GroupInvitationRepository invitationRepository,
                         AuthService authService,
                         ProductEventService productEventService,
                         TransactionalEmailService transactionalEmailService) {
        this.userRepository = userRepository;
        this.friendshipRepository = friendshipRepository;
        this.groupRepository = groupRepository;
        this.membershipRepository = membershipRepository;
        this.groupChallengeRepository = groupChallengeRepository;
        this.groupCompletionRepository = groupCompletionRepository;
        this.groupMessageRepository = groupMessageRepository;
        this.groupReactionRepository = groupReactionRepository;
        this.categoryRepository = categoryRepository;
        this.reportRepository = reportRepository;
        this.notificationRepository = notificationRepository;
        this.invitationRepository = invitationRepository;
        this.authService = authService;
        this.productEventService = productEventService;
        this.transactionalEmailService = transactionalEmailService;
    }

    public List<Map<String, Object>> searchUsers(String query) {
        User me = authService.getCurrentUser();
        if (query == null || query.trim().length() < 2) return Collections.emptyList();
        return userRepository.findTop10ByUsernameContainingIgnoreCaseOrFullNameContainingIgnoreCase(query.trim(), query.trim())
                .stream()
                .filter(u -> !u.getId().equals(me.getId()) && !Boolean.TRUE.equals(u.getIsSuspended()))
                .map(this::toPublicUser)
                .collect(Collectors.toList());
    }

    public Map<String, Object> getFriendsOverview() {
        User me = authService.getCurrentUser();
        List<Friendship> accepted = friendshipRepository.findForUserByStatus(me.getId(), "ACCEPTED");
        List<Friendship> incoming = friendshipRepository.findByAddresseeIdAndStatus(me.getId(), "PENDING");

        List<Map<String, Object>> friends = accepted.stream().map(f -> {
            User other = f.getRequester().getId().equals(me.getId()) ? f.getAddressee() : f.getRequester();
            Map<String, Object> m = toPublicUser(other);
            m.put("friendshipId", f.getId());
            return m;
        }).collect(Collectors.toList());

        List<Map<String, Object>> requests = incoming.stream().map(f -> {
            Map<String, Object> m = toPublicUser(f.getRequester());
            m.put("friendshipId", f.getId());
            return m;
        }).collect(Collectors.toList());

        Map<String, Object> res = new HashMap<>();
        res.put("friends", friends);
        res.put("pendingRequests", requests);
        return res;
    }

    @Transactional
    public Map<String, Object> sendFriendRequest(String username) {
        User me = authService.getCurrentUser();
        User target = userRepository.findByUsernameIgnoreCase(username.trim())
                .orElseThrow(() -> new ResourceNotFoundException("User @" + username + " not found"));
        if (target.getId().equals(me.getId())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Cannot add yourself as a friend");
        }
        Optional<Friendship> existing = friendshipRepository.findBetween(me.getId(), target.getId());
        if (existing.isPresent()) {
            throw new ApiException(HttpStatus.CONFLICT, "Friendship or request already exists (" + existing.get().getStatus() + ")");
        }
        Friendship f = new Friendship();
        f.setRequester(me);
        f.setAddressee(target);
        f.setStatus("PENDING");
        f = friendshipRepository.save(f);

        Notification notif = new Notification();
        notif.setUser(target);
        notif.setTitle("New Friend Request");
        notif.setMessage("@" + me.getUsername() + " sent you a friend request.");
        notif.setType("SYSTEM");
        notificationRepository.save(notif);
        productEventService.track(me.getId(), "FRIEND_REQUEST_SENT", "WEB", null);

        Map<String, Object> res = toPublicUser(target);
        res.put("friendshipId", f.getId());
        res.put("status", f.getStatus());
        return res;
    }

    @Transactional
    public void updateFriendship(Long friendshipId, String action) {
        User me = authService.getCurrentUser();
        Friendship f = friendshipRepository.findById(friendshipId)
                .orElseThrow(() -> new ResourceNotFoundException("Friendship not found"));
        if (!f.getAddressee().getId().equals(me.getId()) && !f.getRequester().getId().equals(me.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Not authorized");
        }
        if ("ACCEPT".equalsIgnoreCase(action)) {
            if (!f.getAddressee().getId().equals(me.getId())) {
                throw new ApiException(HttpStatus.FORBIDDEN, "Only recipient can accept");
            }
            f.setStatus("ACCEPTED");
            friendshipRepository.save(f);
        } else if ("BLOCK".equalsIgnoreCase(action)) {
            f.setStatus("BLOCKED");
            friendshipRepository.save(f);
        } else {
            friendshipRepository.delete(f);
        }
    }

    public List<Map<String, Object>> getMyGroups() {
        User me = authService.getCurrentUser();
        return membershipRepository.findByUserIdWithGroup(me.getId()).stream().map(gm -> {
            ChallengeGroup g = gm.getGroup();
            Map<String, Object> m = new HashMap<>();
            m.put("id", g.getId());
            m.put("name", g.getName());
            m.put("description", g.getDescription());
            m.put("inviteCode", g.getInviteCode());
            m.put("myRole", gm.getRole());
            m.put("memberCount", membershipRepository.countByGroupId(g.getId()));
            m.put("maxParticipants", g.getMaxParticipants());
            m.put("visibility", g.getVisibility());
            return m;
        }).collect(Collectors.toList());
    }

    @Transactional
    public Map<String, Object> createGroup(Map<String, Object> req) {
        User me = authService.getCurrentUser();
        String name = String.valueOf(req.getOrDefault("name", "")).trim();
        if (name.isEmpty()) throw new ApiException(HttpStatus.BAD_REQUEST, "Group name is required");

        int maxP = req.get("maxParticipants") != null ? Integer.parseInt(String.valueOf(req.get("maxParticipants"))) : 20;
        maxP = Math.max(2, Math.min(20, maxP));

        ChallengeGroup group = new ChallengeGroup();
        group.setName(name);
        group.setDescription(req.get("description") != null ? String.valueOf(req.get("description")) : "");
        group.setOwner(me);
        group.setInviteCode("90DC-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase());
        group.setMaxParticipants(maxP);
        group.setVisibility(req.get("visibility") != null ? String.valueOf(req.get("visibility")).toUpperCase() : "PRIVATE");
        group = groupRepository.save(group);

        GroupMembership ownerMembership = new GroupMembership();
        ownerMembership.setGroup(group);
        ownerMembership.setUser(me);
        ownerMembership.setRole("OWNER");
        membershipRepository.save(ownerMembership);
        productEventService.track(me.getId(), "GROUP_CREATED", "WEB", null);

        Map<String, Object> res = new HashMap<>();
        res.put("id", group.getId());
        res.put("name", group.getName());
        res.put("inviteCode", group.getInviteCode());
        return res;
    }

    @Transactional
    public Map<String, Object> joinGroupByCode(String inviteCode) {
        User me = authService.getCurrentUser();
        ChallengeGroup group = groupRepository.findByInviteCode(inviteCode.trim().toUpperCase())
                .orElseThrow(() -> new ResourceNotFoundException("Invalid group invite code"));

        if (membershipRepository.existsByGroupIdAndUserId(group.getId(), me.getId())) {
            throw new ApiException(HttpStatus.CONFLICT, "You are already a member of this group");
        }
        long currentCount = membershipRepository.countByGroupId(group.getId());
        if (currentCount >= group.getMaxParticipants()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "This group has reached its maximum capacity (" + group.getMaxParticipants() + ")");
        }

        GroupMembership gm = new GroupMembership();
        gm.setGroup(group);
        gm.setUser(me);
        gm.setRole("MEMBER");
        membershipRepository.save(gm);

        Map<String, Object> res = new HashMap<>();
        res.put("id", group.getId());
        res.put("name", group.getName());
        return res;
    }

    public Map<String, Object> getGroupDetails(Long groupId) {
        User me = authService.getCurrentUser();
        GroupMembership myMembership = membershipRepository.findByGroupIdAndUserId(groupId, me.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.FORBIDDEN, "You are not a member of this group"));

        ChallengeGroup group = myMembership.getGroup();
        List<GroupMembership> members = membershipRepository.findByGroupIdOrderByJoinedAtAsc(groupId);
        List<GroupChallenge> challenges = groupChallengeRepository.findByGroupIdOrderByCreatedAtDesc(groupId);
        List<GroupMessage> messages = groupMessageRepository.findTop50ByGroupIdOrderByCreatedAtDesc(groupId);

        Map<String, Object> res = new HashMap<>();
        res.put("id", group.getId());
        res.put("name", group.getName());
        res.put("description", group.getDescription());
        res.put("inviteCode", group.getInviteCode());
        res.put("myRole", myMembership.getRole());
        res.put("maxParticipants", group.getMaxParticipants());
        res.put("members", members.stream().map(m -> {
            Map<String, Object> u = toPublicUser(m.getUser());
            u.put("groupRole", m.getRole());
            u.put("joinedAt", m.getJoinedAt());
            return u;
        }).collect(Collectors.toList()));

        res.put("challenges", challenges.stream().map(gc -> {
            Map<String, Object> c = new HashMap<>();
            c.put("id", gc.getId());
            c.put("name", gc.getName());
            c.put("objective", gc.getObjective());
            c.put("categoryName", gc.getCategory().getName());
            c.put("startDate", gc.getStartDate());
            c.put("endDate", gc.getEndDate());
            c.put("durationDays", gc.getDurationDays());
            c.put("dailyTarget", gc.getDailyTarget());
            c.put("restDays", gc.getRestDays());
            c.put("status", gc.getStatus());
            c.put("leaderboard", computeLeaderboard(gc, members));
            return c;
        }).collect(Collectors.toList()));

        res.put("messages", messages.stream().map(msg -> {
            Map<String, Object> mm = new HashMap<>();
            mm.put("id", msg.getId());
            mm.put("userId", msg.getUser().getId());
            mm.put("fullName", msg.getUser().getFullName());
            mm.put("username", msg.getUser().getUsername());
            mm.put("content", msg.getContent());
            mm.put("createdAt", msg.getCreatedAt());
            return mm;
        }).collect(Collectors.toList()));

        return res;
    }

    @Transactional
    public Map<String, Object> createGroupChallenge(Long groupId, Map<String, Object> req) {
        User me = authService.getCurrentUser();
        GroupMembership membership = membershipRepository.findByGroupIdAndUserId(groupId, me.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.FORBIDDEN, "Not a group member"));
        if (!"OWNER".equals(membership.getRole()) && !"MODERATOR".equals(membership.getRole())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Only group owners or moderators can create group challenges");
        }

        Long catId = Long.valueOf(String.valueOf(req.get("categoryId")));
        ChallengeCategory cat = categoryRepository.findById(catId)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));

        LocalDate start = req.get("startDate") != null ? LocalDate.parse(String.valueOf(req.get("startDate"))) : LocalDate.now();
        int duration = req.get("durationDays") != null ? Integer.parseInt(String.valueOf(req.get("durationDays"))) : 90;
        int dailyTarget = req.get("dailyTarget") != null ? Math.max(1, Integer.parseInt(String.valueOf(req.get("dailyTarget")))) : 2;

        GroupChallenge gc = new GroupChallenge();
        gc.setGroup(membership.getGroup());
        gc.setCategory(cat);
        gc.setName(String.valueOf(req.get("name")).trim());
        gc.setObjective(req.get("objective") != null ? String.valueOf(req.get("objective")) : "");
        gc.setStartDate(start);
        gc.setDurationDays(duration);
        gc.setEndDate(start.plusDays(duration - 1L));
        gc.setDailyTarget(dailyTarget);
        gc.setRestDays(req.get("restDays") != null ? String.valueOf(req.get("restDays")) : "SUN");
        gc.setStatus("ACTIVE");
        gc = groupChallengeRepository.save(gc);

        GroupMessage announcement = new GroupMessage();
        announcement.setGroup(membership.getGroup());
        announcement.setUser(me);
        announcement.setContent("Started a new shared squad challenge: " + gc.getName()
                + " (Daily target: " + dailyTarget + ", " + duration + " days)");
        groupMessageRepository.save(announcement);

        List<GroupMembership> squadMembers = membershipRepository.findByGroupIdOrderByJoinedAtAsc(groupId);
        for (GroupMembership m : squadMembers) {
            if (!m.getUser().getId().equals(me.getId())) {
                Notification notif = new Notification();
                notif.setUser(m.getUser());
                notif.setTitle("New Squad Challenge");
                notif.setMessage("@" + me.getUsername() + " launched \"" + gc.getName()
                        + "\" in " + membership.getGroup().getName() + ".");
                notif.setType("SYSTEM");
                notificationRepository.save(notif);
            }
        }

        return Collections.singletonMap("id", gc.getId());
    }

    public List<Map<String, Object>> getMyGroupChallenges() {
        User me = authService.getCurrentUser();
        List<GroupMembership> memberships = membershipRepository.findByUserIdWithGroup(me.getId());
        List<Map<String, Object>> result = new ArrayList<>();
        for (GroupMembership gm : memberships) {
            ChallengeGroup g = gm.getGroup();
            List<GroupChallenge> challenges = groupChallengeRepository.findByGroupIdOrderByCreatedAtDesc(g.getId());
            for (GroupChallenge gc : challenges) {
                Map<String, Object> item = new HashMap<>();
                item.put("id", gc.getId());
                item.put("groupId", g.getId());
                item.put("groupName", g.getName());
                item.put("myRole", gm.getRole());
                item.put("name", gc.getName());
                item.put("objective", gc.getObjective());
                item.put("categoryName", gc.getCategory().getName());
                item.put("startDate", gc.getStartDate());
                item.put("endDate", gc.getEndDate());
                item.put("durationDays", gc.getDurationDays());
                item.put("dailyTarget", gc.getDailyTarget());
                item.put("status", gc.getStatus());
                result.add(item);
            }
        }
        return result;
    }

    @Transactional
    public Map<String, Object> checkInGroupChallenge(Long gcId, Map<String, Object> req) {
        User me = authService.getCurrentUser();
        GroupChallenge gc = groupChallengeRepository.findById(gcId)
                .orElseThrow(() -> new ResourceNotFoundException("Group challenge not found"));
        if (!membershipRepository.existsByGroupIdAndUserId(gc.getGroup().getId(), me.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Not a group member");
        }

        LocalDate date = req.get("date") != null ? LocalDate.parse(String.valueOf(req.get("date"))) : LocalDate.now();
        int tasksDone = req.get("tasksCompleted") != null ? Math.max(0, Integer.parseInt(String.valueOf(req.get("tasksCompleted")))) : gc.getDailyTarget();
        boolean restDay = Boolean.parseBoolean(String.valueOf(req.getOrDefault("isRestDay", "false")));

        // Fair normalized scoring: capped at 100 points per day against agreed dailyTarget
        double dailyScore = restDay ? 0.0 : Math.min(100.0, (tasksDone * 100.0) / Math.max(1, gc.getDailyTarget()));

        GroupCompletion comp = groupCompletionRepository
                .findByGroupChallengeIdAndUserIdAndCompletionDate(gcId, me.getId(), date)
                .orElseGet(() -> {
                    GroupCompletion c = new GroupCompletion();
                    c.setGroupChallenge(gc);
                    c.setUser(me);
                    c.setCompletionDate(date);
                    return c;
                });

        comp.setTasksCompleted(tasksDone);
        comp.setTargetTasks(gc.getDailyTarget());
        comp.setIsRestDay(restDay);
        comp.setScorePoints(Math.round(dailyScore * 10.0) / 10.0);
        comp.setNote(req.get("note") != null ? String.valueOf(req.get("note")) : null);
        comp = groupCompletionRepository.save(comp);

        Map<String, Object> res = new HashMap<>();
        res.put("id", comp.getId());
        res.put("scorePoints", comp.getScorePoints());
        return res;
    }

    /**
     * Normalized Fair Leaderboard Formula:
     * Average of daily normalized scores over eligible (non-rest) elapsed days + capped consistency bonus.
     */
    public List<Map<String, Object>> computeLeaderboard(GroupChallenge gc, List<GroupMembership> members) {
        List<GroupCompletion> all = groupCompletionRepository.findByGroupChallengeIdOrderByCompletionDateDesc(gc.getId());
        Map<Long, List<GroupCompletion>> byUser = all.stream().collect(Collectors.groupingBy(c -> c.getUser().getId()));

        LocalDate today = LocalDate.now();
        LocalDate endCalc = today.isBefore(gc.getEndDate()) ? today : gc.getEndDate();
        long elapsedDays = gc.getStartDate().isAfter(endCalc) ? 1 : Math.max(1, ChronoUnit.DAYS.between(gc.getStartDate(), endCalc) + 1);

        List<Map<String, Object>> rows = new ArrayList<>();
        for (GroupMembership m : members) {
            User u = m.getUser();
            List<GroupCompletion> userComps = byUser.getOrDefault(u.getId(), Collections.emptyList());
            long restDaysLogged = userComps.stream().filter(c -> Boolean.TRUE.equals(c.getIsRestDay())).count();
            long eligibleDays = Math.max(1, elapsedDays - restDaysLogged);
            double totalPoints = userComps.stream().filter(c -> !Boolean.TRUE.equals(c.getIsRestDay())).mapToDouble(GroupCompletion::getScorePoints).sum();
            long activeDays = userComps.stream().filter(c -> !Boolean.TRUE.equals(c.getIsRestDay()) && c.getScorePoints() > 0).count();
            double normalizedScore = Math.min(100.0, Math.round((totalPoints / eligibleDays) * 10.0) / 10.0);

            Map<String, Object> row = new HashMap<>();
            row.put("userId", u.getId());
            row.put("fullName", u.getFullName());
            row.put("username", u.getUsername());
            row.put("normalizedScore", normalizedScore);
            row.put("activeDays", activeDays);
            row.put("xpPoints", u.getXpPoints());
            rows.add(row);
        }

        // Deterministic tie-breaking: normalizedScore DESC, activeDays DESC, fullName ASC
        rows.sort((a, b) -> {
            int cmp = Double.compare((Double) b.get("normalizedScore"), (Double) a.get("normalizedScore"));
            if (cmp != 0) return cmp;
            int cmp2 = Long.compare((Long) b.get("activeDays"), (Long) a.get("activeDays"));
            if (cmp2 != 0) return cmp2;
            return String.valueOf(a.get("fullName")).compareToIgnoreCase(String.valueOf(b.get("fullName")));
        });

        for (int i = 0; i < rows.size(); i++) {
            rows.get(i).put("rank", i + 1);
        }
        return rows;
    }

    @Transactional
    public void postMessage(Long groupId, String content) {
        User me = authService.getCurrentUser();
        ChallengeGroup group = groupRepository.findById(groupId)
                .orElseThrow(() -> new ResourceNotFoundException("Group not found"));
        if (!membershipRepository.existsByGroupIdAndUserId(groupId, me.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Not a group member");
        }
        GroupMessage msg = new GroupMessage();
        msg.setGroup(group);
        msg.setUser(me);
        msg.setContent(content.trim());
        groupMessageRepository.save(msg);
    }

    @Transactional
    public void reportContent(Map<String, Object> req) {
        User me = authService.getCurrentUser();
        ModerationReport rep = new ModerationReport();
        rep.setReporter(me);
        if (req.get("reportedUserId") != null) rep.setReportedUserId(Long.valueOf(String.valueOf(req.get("reportedUserId"))));
        if (req.get("groupId") != null) rep.setGroupId(Long.valueOf(String.valueOf(req.get("groupId"))));
        rep.setReason(String.valueOf(req.getOrDefault("reason", "Inappropriate behavior")));
        rep.setDetails(req.get("details") != null ? String.valueOf(req.get("details")) : "");
        reportRepository.save(rep);
    }

    @Transactional
    public Map<String, Object> inviteByEmail(Long groupId, String rawEmail) {
        User me = authService.getCurrentUser();
        ChallengeGroup group = groupRepository.findById(groupId)
                .orElseThrow(() -> new ResourceNotFoundException("Group not found"));
        if (!membershipRepository.existsByGroupIdAndUserId(groupId, me.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Only group members can invite friends");
        }
        if (rawEmail == null || !rawEmail.contains("@")) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Valid email address is required");
        }
        String email = rawEmail.trim().toLowerCase();
        if (email.equalsIgnoreCase(me.getEmail())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "You cannot invite yourself");
        }
        if (membershipRepository.countByGroupId(groupId) >= group.getMaxParticipants()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Group participant limit reached");
        }
        long recentCount = invitationRepository.countByInviterIdAndCreatedAtAfter(me.getId(), java.time.LocalDateTime.now().minusHours(24));
        if (recentCount >= 20) {
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "Daily invitation limit reached. Try again later.");
        }
        Optional<GroupInvitation> existing = invitationRepository.findByGroupIdAndInviteeEmailIgnoreCaseAndStatus(groupId, email, "PENDING");
        if (existing.isPresent() && existing.get().getExpiresAt().isAfter(java.time.LocalDateTime.now())) {
            throw new ApiException(HttpStatus.CONFLICT, "An active invitation is already pending for this email");
        }

        String rawToken = transactionalEmailService.generateRawToken();
        GroupInvitation inv = new GroupInvitation();
        inv.setGroup(group);
        inv.setInviter(me);
        inv.setInviteeEmail(email);
        inv.setTokenHash(transactionalEmailService.hashToken(rawToken));
        inv.setStatus("PENDING");
        inv.setExpiresAt(java.time.LocalDateTime.now().plusHours(friendInviteTtlHours));
        inv = invitationRepository.save(inv);

        transactionalEmailService.sendGroupInvitationEmail(email, me.getFullName(), group.getName(), rawToken, friendInviteTtlHours);

        Map<String, Object> m = new HashMap<>();
        m.put("id", inv.getId());
        m.put("inviteeEmail", inv.getInviteeEmail());
        m.put("status", inv.getStatus());
        m.put("expiresAt", inv.getExpiresAt());
        return m;
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getGroupInvitations(Long groupId) {
        User me = authService.getCurrentUser();
        if (!membershipRepository.existsByGroupIdAndUserId(groupId, me.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Not a group member");
        }
        return invitationRepository.findByGroupIdOrderByCreatedAtDesc(groupId).stream().map(inv -> {
            Map<String, Object> m = new HashMap<>();
            m.put("id", inv.getId());
            m.put("inviteeEmail", inv.getInviteeEmail());
            m.put("status", inv.getStatus());
            m.put("expiresAt", inv.getExpiresAt());
            m.put("lastSentAt", inv.getLastSentAt());
            return m;
        }).collect(Collectors.toList());
    }

    @Transactional
    public void resendInvitation(Long invitationId) {
        User me = authService.getCurrentUser();
        GroupInvitation inv = invitationRepository.findById(invitationId)
                .orElseThrow(() -> new ResourceNotFoundException("Invitation not found"));
        if (!membershipRepository.existsByGroupIdAndUserId(inv.getGroup().getId(), me.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Not authorized");
        }
        if (!"PENDING".equals(inv.getStatus())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Only pending invitations can be resent");
        }
        java.time.LocalDateTime allowedAt = inv.getLastSentAt().plusSeconds(resendCooldownSeconds);
        if (allowedAt.isAfter(java.time.LocalDateTime.now())) {
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "Please wait before resending this invitation");
        }
        String rawToken = transactionalEmailService.generateRawToken();
        inv.setTokenHash(transactionalEmailService.hashToken(rawToken));
        inv.setExpiresAt(java.time.LocalDateTime.now().plusHours(friendInviteTtlHours));
        inv.setLastSentAt(java.time.LocalDateTime.now());
        invitationRepository.save(inv);
        transactionalEmailService.sendGroupInvitationEmail(inv.getInviteeEmail(), me.getFullName(), inv.getGroup().getName(), rawToken, friendInviteTtlHours);
    }

    @Transactional(readOnly = true)
    public Map<String, Object> previewInvitation(String rawToken) {
        String hash = transactionalEmailService.hashToken(rawToken == null ? "" : rawToken.trim());
        GroupInvitation inv = invitationRepository.findByTokenHash(hash)
                .orElseThrow(() -> new ResourceNotFoundException("Invitation not found or invalid"));
        Map<String, Object> m = new HashMap<>();
        m.put("groupName", inv.getGroup().getName());
        m.put("inviterName", inv.getInviter().getFullName());
        m.put("status", inv.getExpiresAt().isBefore(java.time.LocalDateTime.now()) && "PENDING".equals(inv.getStatus()) ? "EXPIRED" : inv.getStatus());
        m.put("expiresAt", inv.getExpiresAt());
        return m;
    }

    @Transactional
    public Map<String, Object> acceptInvitation(String rawToken) {
        User me = authService.getCurrentUser();
        if (!Boolean.TRUE.equals(me.getEmailVerified())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Please verify your email address before joining a group");
        }
        String hash = transactionalEmailService.hashToken(rawToken == null ? "" : rawToken.trim());
        GroupInvitation inv = invitationRepository.findByTokenHash(hash)
                .orElseThrow(() -> new ResourceNotFoundException("Invitation not found or invalid"));
        if (!"PENDING".equals(inv.getStatus())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "This invitation has already been " + inv.getStatus().toLowerCase());
        }
        if (inv.getExpiresAt().isBefore(java.time.LocalDateTime.now())) {
            inv.setStatus("EXPIRED");
            invitationRepository.save(inv);
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invitation has expired");
        }
        if (!inv.getInviteeEmail().equalsIgnoreCase(me.getEmail())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "This invitation was sent to a different email address");
        }
        ChallengeGroup group = inv.getGroup();
        if (!membershipRepository.existsByGroupIdAndUserId(group.getId(), me.getId())) {
            if (membershipRepository.countByGroupId(group.getId()) >= group.getMaxParticipants()) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Group participant limit reached");
            }
            GroupMembership m = new GroupMembership();
            m.setGroup(group);
            m.setUser(me);
            m.setRole("MEMBER");
            membershipRepository.save(m);
        }
        inv.setStatus("ACCEPTED");
        inv.setAcceptedAt(java.time.LocalDateTime.now());
        invitationRepository.save(inv);

        Map<String, Object> res = new HashMap<>();
        res.put("groupId", group.getId());
        res.put("groupName", group.getName());
        return res;
    }

    private Map<String, Object> toPublicUser(User u) {
        Map<String, Object> m = new HashMap<>();
        m.put("id", u.getId());
        m.put("fullName", u.getFullName());
        m.put("username", u.getUsername());
        m.put("avatarUrl", u.getAvatarUrl());
        m.put("xpPoints", u.getXpPoints());
        m.put("levelNum", u.getLevelNum());
        return m;
    }
}
