package com.ninetydays.controller;

import com.ninetydays.dto.ApiResponse;
import com.ninetydays.service.SocialService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/social")
public class SocialController {

    private final SocialService socialService;

    public SocialController(SocialService socialService) {
        this.socialService = socialService;
    }

    @GetMapping("/users/search")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> searchUsers(@RequestParam String q) {
        return ResponseEntity.ok(ApiResponse.ok(socialService.searchUsers(q)));
    }

    @GetMapping("/friends")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getFriends() {
        return ResponseEntity.ok(ApiResponse.ok(socialService.getFriendsOverview()));
    }

    @PostMapping("/friends/request")
    public ResponseEntity<ApiResponse<Map<String, Object>>> sendFriendRequest(@RequestBody Map<String, String> req) {
        return ResponseEntity.ok(ApiResponse.ok("Friend request sent", socialService.sendFriendRequest(req.get("username"))));
    }

    @PatchMapping("/friends/{id}/{action}")
    public ResponseEntity<ApiResponse<Void>> updateFriendship(@PathVariable Long id, @PathVariable String action) {
        socialService.updateFriendship(id, action);
        return ResponseEntity.ok(ApiResponse.ok("Friendship updated", null));
    }

    @GetMapping("/groups")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getMyGroups() {
        return ResponseEntity.ok(ApiResponse.ok(socialService.getMyGroups()));
    }

    @GetMapping("/group-challenges")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getMyGroupChallenges() {
        return ResponseEntity.ok(ApiResponse.ok(socialService.getMyGroupChallenges()));
    }

    @PostMapping("/groups")
    public ResponseEntity<ApiResponse<Map<String, Object>>> createGroup(@RequestBody Map<String, Object> req) {
        return ResponseEntity.ok(ApiResponse.ok("Group created", socialService.createGroup(req)));
    }

    @PostMapping("/groups/join")
    public ResponseEntity<ApiResponse<Map<String, Object>>> joinGroup(@RequestBody Map<String, String> req) {
        return ResponseEntity.ok(ApiResponse.ok("Joined group!", socialService.joinGroupByCode(req.get("inviteCode"))));
    }

    @GetMapping("/groups/{id}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getGroupDetails(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(socialService.getGroupDetails(id)));
    }

    @PostMapping("/groups/{id}/challenges")
    public ResponseEntity<ApiResponse<Map<String, Object>>> createGroupChallenge(@PathVariable Long id,
                                                                               @RequestBody Map<String, Object> req) {
        return ResponseEntity.ok(ApiResponse.ok("Group challenge started", socialService.createGroupChallenge(id, req)));
    }

    @PostMapping("/group-challenges/{gcId}/checkin")
    public ResponseEntity<ApiResponse<Map<String, Object>>> checkIn(@PathVariable Long gcId,
                                                                  @RequestBody Map<String, Object> req) {
        return ResponseEntity.ok(ApiResponse.ok("Check-in recorded", socialService.checkInGroupChallenge(gcId, req)));
    }

    @PostMapping("/groups/{id}/messages")
    public ResponseEntity<ApiResponse<Void>> postMessage(@PathVariable Long id, @RequestBody Map<String, String> req) {
        socialService.postMessage(id, req.get("content"));
        return ResponseEntity.ok(ApiResponse.ok("Message posted", null));
    }

    @PostMapping("/report")
    public ResponseEntity<ApiResponse<Void>> report(@RequestBody Map<String, Object> req) {
        socialService.reportContent(req);
        return ResponseEntity.ok(ApiResponse.ok("Report submitted", null));
    }

    @PostMapping("/groups/{id}/invite-email")
    public ResponseEntity<ApiResponse<Map<String, Object>>> inviteByEmail(@PathVariable Long id, @RequestBody Map<String, String> req) {
        return ResponseEntity.ok(ApiResponse.ok("Invitation sent", socialService.inviteByEmail(id, req.get("email"))));
    }

    @GetMapping("/groups/{id}/invitations")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getGroupInvitations(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(socialService.getGroupInvitations(id)));
    }

    @PostMapping("/invitations/{id}/resend")
    public ResponseEntity<ApiResponse<Void>> resendInvitation(@PathVariable Long id) {
        socialService.resendInvitation(id);
        return ResponseEntity.ok(ApiResponse.ok("Invitation resent", null));
    }

    @GetMapping("/invitations/preview")
    public ResponseEntity<ApiResponse<Map<String, Object>>> previewInvitation(@RequestParam String token) {
        return ResponseEntity.ok(ApiResponse.ok(socialService.previewInvitation(token)));
    }

    @PostMapping("/invitations/accept")
    public ResponseEntity<ApiResponse<Map<String, Object>>> acceptInvitation(@RequestBody Map<String, String> req) {
        return ResponseEntity.ok(ApiResponse.ok("Joined group!", socialService.acceptInvitation(req.get("token"))));
    }
}
