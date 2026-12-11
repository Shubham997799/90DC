package com.ninetydays;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
public class BackendIntegrationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private com.ninetydays.service.TransactionalEmailService emailService;

    private final ObjectMapper mapper = new ObjectMapper();

    @Test
    void healthAndCategoriesArePublic() throws Exception {
        mockMvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("UP"));

        mockMvc.perform(get("/api/categories"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        mockMvc.perform(get("/api/templates"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    void standardUserCannotAccessAdminPortal() throws Exception {
        MvcResult loginRes = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"demo@90days.app\",\"password\":\"Demo@123\"}"))
                .andExpect(status().isOk())
                .andReturn();

        JsonNode json = mapper.readTree(loginRes.getResponse().getContentAsString());
        String token = json.get("data").get("token").asText();

        mockMvc.perform(get("/api/admin/overview")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());
    }

    @Test
    void superAdminCanAccessBusinessOverview() throws Exception {
        MvcResult loginRes = mockMvc.perform(post("/api/auth/admin/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"admin@90days.app\",\"password\":\"Admin@123\"}"))
                .andExpect(status().isOk())
                .andReturn();

        JsonNode json = mapper.readTree(loginRes.getResponse().getContentAsString());
        String token = json.get("data").get("token").asText();

        mockMvc.perform(get("/api/admin/overview")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalRegistrations").isNumber())
                .andExpect(jsonPath("$.data.apiMetrics.p50Ms").isNumber());

        mockMvc.perform(get("/api/admin/badges")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").isArray());

        // Unified /api/auth/login also authenticates admin and returns SUPER_ADMIN role
        MvcResult unifiedAdminRes = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"admin@90days.app\",\"password\":\"Admin@123\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.user.role").value("SUPER_ADMIN"))
                .andReturn();
        String unifiedToken = mapper.readTree(unifiedAdminRes.getResponse().getContentAsString()).get("data").get("token").asText();
        mockMvc.perform(get("/api/admin/email-diagnostics")
                        .header("Authorization", "Bearer " + unifiedToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.countsByStatus").exists());
    }

    @Test
    void standardUserRejectedFromAdminLogin() throws Exception {
        mockMvc.perform(post("/api/auth/admin/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"demo@90days.app\",\"password\":\"Demo@123\"}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void wellnessAndTemplatesWorkForAuthenticatedUser() throws Exception {
        MvcResult loginRes = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"demo@90days.app\",\"password\":\"Demo@123\"}"))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode json = mapper.readTree(loginRes.getResponse().getContentAsString());
        String token = json.get("data").get("token").asText();

        mockMvc.perform(get("/api/templates")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].difficulty").exists());

        mockMvc.perform(get("/api/wellness/activities")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.stepGoal").exists());

        mockMvc.perform(get("/api/wellness/hydration")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.targetMl").exists());

        mockMvc.perform(get("/api/wellness/nutrition")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.mealIdeas").isArray());

        mockMvc.perform(get("/api/admin/templates")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());
    }

    @Test
    void crossAccountIsolationEmailVerificationAndGroupInviteFlow() throws Exception {
        long suffix = System.currentTimeMillis();
        String emailA = "usera_" + suffix + "@test90dc.app";
        String emailB = "userb_" + suffix + "@test90dc.app";

        // 1. Register User A -> verificationRequired=true, token=null
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"fullName\":\"User Alpha\",\"email\":\"" + emailA + "\",\"password\":\"Pass@123\",\"confirmPassword\":\"Pass@123\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.verificationRequired").value(true));

        // 2. Unverified login blocked with 403
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"" + emailA + "\",\"password\":\"Pass@123\"}"))
                .andExpect(status().isForbidden());

        // 3. Verification status & resend cooldown enforced with 429 + structured remainingSeconds
        mockMvc.perform(get("/api/auth/verification-status?email=" + emailA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.canResend").value(false))
                .andExpect(jsonPath("$.data.remainingSeconds").isNumber())
                .andExpect(jsonPath("$.data.emailMasked").exists());

        mockMvc.perform(post("/api/auth/resend-verification")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"" + emailA + "\"}"))
                .andExpect(status().isTooManyRequests())
                .andExpect(jsonPath("$.data.remainingSeconds").isNumber())
                .andExpect(jsonPath("$.data.retryAfterSeconds").isNumber())
                .andExpect(jsonPath("$.data.canResend").value(false));

        // 3b. Resend webhook processing + idempotent duplicate ignore
        mockMvc.perform(post("/api/webhooks/resend")
                        .header("svix-id", "svix_test_" + suffix)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"type\":\"email.delivered\",\"data\":{\"email_id\":\"dev-test\"}}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("DELIVERED"));

        mockMvc.perform(post("/api/webhooks/resend")
                        .header("svix-id", "svix_test_" + suffix)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"type\":\"email.delivered\",\"data\":{\"email_id\":\"dev-test\"}}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.duplicate").value(true));

        // 4. Verify Email A using dev-captured token
        String linkA = emailService.getDevCapturedLink(emailA);
        String tokenParamA = linkA.substring(linkA.indexOf("token=") + 6);

        MvcResult verifyResA = mockMvc.perform(post("/api/auth/verify-email")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"token\":\"" + tokenParamA + "\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.token").isNotEmpty())
                .andReturn();
        String jwtA = mapper.readTree(verifyResA.getResponse().getContentAsString()).get("data").get("token").asText();

        // 5. Token reuse rejected
        mockMvc.perform(post("/api/auth/verify-email")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"token\":\"" + tokenParamA + "\"}"))
                .andExpect(status().isBadRequest());

        // 6. Fresh User A dashboard must have 0 challenges & 0 tasks
        mockMvc.perform(get("/api/analytics/dashboard")
                        .header("Authorization", "Bearer " + jwtA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.activeChallenges").value(0))
                .andExpect(jsonPath("$.data.totalCompletedTasks").value(0));

        // 7. User A creates a private challenge
        MvcResult chRes = mockMvc.perform(post("/api/challenges")
                        .header("Authorization", "Bearer " + jwtA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Alpha Private Challenge\",\"categoryId\":1,\"startDate\":\"2026-12-10\",\"durationDays\":90,\"dailyTarget\":2}"))
                .andExpect(status().isOk())
                .andReturn();
        long chIdA = mapper.readTree(chRes.getResponse().getContentAsString()).get("data").get("id").asLong();

        // 8. Register & verify User B
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"fullName\":\"User Beta\",\"email\":\"" + emailB + "\",\"password\":\"Pass@123\",\"confirmPassword\":\"Pass@123\"}"))
                .andExpect(status().isOk());
        String linkB = emailService.getDevCapturedLink(emailB);
        String tokenParamB = linkB.substring(linkB.indexOf("token=") + 6);
        MvcResult verifyResB = mockMvc.perform(post("/api/auth/verify-email")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"token\":\"" + tokenParamB + "\"}"))
                .andExpect(status().isOk())
                .andReturn();
        String jwtB = mapper.readTree(verifyResB.getResponse().getContentAsString()).get("data").get("token").asText();

        // 9. Cross-account isolation: User B cannot view User A's challenge
        mockMvc.perform(get("/api/challenges/" + chIdA)
                        .header("Authorization", "Bearer " + jwtB))
                .andExpect(status().isNotFound());

        // 10. Group email invitation flow: User A creates group & invites User B by email
        MvcResult grpRes = mockMvc.perform(post("/api/social/groups")
                        .header("Authorization", "Bearer " + jwtA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Alpha Squad\",\"description\":\"Test squad\"}"))
                .andExpect(status().isOk())
                .andReturn();
        long grpId = mapper.readTree(grpRes.getResponse().getContentAsString()).get("data").get("id").asLong();

        mockMvc.perform(post("/api/social/groups/" + grpId + "/invite-email")
                        .header("Authorization", "Bearer " + jwtA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"" + emailB + "\"}"))
                .andExpect(status().isOk());

        String inviteLink = emailService.getDevCapturedLink(emailB);
        String inviteToken = inviteLink.substring(inviteLink.indexOf("token=") + 6);

        // Preview works publicly
        mockMvc.perform(get("/api/social/invitations/preview?token=" + inviteToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.groupName").value("Alpha Squad"));

        // User B accepts invitation explicitly
        mockMvc.perform(post("/api/social/invitations/accept")
                        .header("Authorization", "Bearer " + jwtB)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"token\":\"" + inviteToken + "\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.groupName").value("Alpha Squad"));

        // Reusing accepted invite token is rejected
        mockMvc.perform(post("/api/social/invitations/accept")
                        .header("Authorization", "Bearer " + jwtB)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"token\":\"" + inviteToken + "\"}"))
                .andExpect(status().isBadRequest());

        // 10b. User A creates a mutual squad challenge; User B sees it in squad details, group-challenges, and can check in
        MvcResult gcRes = mockMvc.perform(post("/api/social/groups/" + grpId + "/challenges")
                        .header("Authorization", "Bearer " + jwtA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Squad Mutual Sprint\",\"objective\":\"Daily habit\",\"categoryId\":1,\"dailyTarget\":2,\"durationDays\":90}"))
                .andExpect(status().isOk())
                .andReturn();
        long gcId = mapper.readTree(gcRes.getResponse().getContentAsString()).get("data").get("id").asLong();

        mockMvc.perform(get("/api/social/groups")
                        .header("Authorization", "Bearer " + jwtB))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].id").value(grpId));

        mockMvc.perform(get("/api/social/groups/" + grpId)
                        .header("Authorization", "Bearer " + jwtB))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.challenges[0].id").value(gcId))
                .andExpect(jsonPath("$.data.challenges[0].name").value("Squad Mutual Sprint"))
                .andExpect(jsonPath("$.data.challenges[0].leaderboard.length()").value(2))
                .andExpect(jsonPath("$.data.messages.length()").value(1));

        mockMvc.perform(get("/api/social/group-challenges")
                        .header("Authorization", "Bearer " + jwtB))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].id").value(gcId))
                .andExpect(jsonPath("$.data[0].groupId").value(grpId))
                .andExpect(jsonPath("$.data[0].name").value("Squad Mutual Sprint"));

        mockMvc.perform(post("/api/social/group-challenges/" + gcId + "/checkin")
                        .header("Authorization", "Bearer " + jwtB)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"tasksCompleted\":2,\"isRestDay\":false}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.scorePoints").value(100.0));

        // 11. Persistent session refresh rotation & logout revocation
        MvcResult loginSess = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"" + emailA + "\",\"password\":\"Pass@123\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.refreshToken").isNotEmpty())
                .andReturn();
        String rt1 = mapper.readTree(loginSess.getResponse().getContentAsString()).get("data").get("refreshToken").asText();

        MvcResult refreshRes = mockMvc.perform(post("/api/auth/refresh")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"refreshToken\":\"" + rt1 + "\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.token").isNotEmpty())
                .andExpect(jsonPath("$.data.refreshToken").isNotEmpty())
                .andReturn();
        String jwtRefreshed = mapper.readTree(refreshRes.getResponse().getContentAsString()).get("data").get("token").asText();
        String rt2 = mapper.readTree(refreshRes.getResponse().getContentAsString()).get("data").get("refreshToken").asText();

        // Old rotated refresh token cannot be reused
        mockMvc.perform(post("/api/auth/refresh")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"refreshToken\":\"" + rt1 + "\"}"))
                .andExpect(status().isUnauthorized());

        // Logout revokes session
        mockMvc.perform(post("/api/auth/logout")
                        .header("Authorization", "Bearer " + jwtRefreshed)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"refreshToken\":\"" + rt2 + "\"}"))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/auth/refresh")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"refreshToken\":\"" + rt2 + "\"}"))
                .andExpect(status().isUnauthorized());
    }
}
