package com.ninetydays.controller;

import com.ninetydays.dto.ApiResponse;
import com.ninetydays.dto.ChallengeDtos.*;
import com.ninetydays.service.ChallengeService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api/challenges")
public class ChallengeController {

    private final ChallengeService challengeService;

    public ChallengeController(ChallengeService challengeService) {
        this.challengeService = challengeService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<ChallengeResponse>>> getAll(@RequestParam(required = false) String status) {
        return ResponseEntity.ok(ApiResponse.ok(challengeService.getChallenges(status)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ChallengeResponse>> getOne(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(challengeService.getChallenge(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ChallengeResponse>> create(@Valid @RequestBody ChallengeRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Challenge created successfully", challengeService.createChallenge(request)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<ChallengeResponse>> update(@PathVariable Long id,
                                                                 @Valid @RequestBody ChallengeRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Challenge updated", challengeService.updateChallenge(id, request)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        challengeService.deleteChallenge(id);
        return ResponseEntity.ok(ApiResponse.ok("Challenge deleted", null));
    }

    @PatchMapping("/{id}/pause")
    public ResponseEntity<ApiResponse<ChallengeResponse>> pause(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("Challenge paused", challengeService.changeStatus(id, "PAUSED")));
    }

    @PatchMapping("/{id}/resume")
    public ResponseEntity<ApiResponse<ChallengeResponse>> resume(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("Challenge resumed", challengeService.changeStatus(id, "ACTIVE")));
    }

    @PatchMapping("/{id}/archive")
    public ResponseEntity<ApiResponse<ChallengeResponse>> archive(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("Challenge archived", challengeService.changeStatus(id, "ARCHIVED")));
    }

    @PatchMapping("/{id}/complete")
    public ResponseEntity<ApiResponse<ChallengeResponse>> complete(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("Challenge completed!", challengeService.changeStatus(id, "COMPLETED")));
    }
}
