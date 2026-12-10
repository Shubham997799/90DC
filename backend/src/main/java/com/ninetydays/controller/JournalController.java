package com.ninetydays.controller;

import com.ninetydays.dto.ApiResponse;
import com.ninetydays.entity.Challenge;
import com.ninetydays.entity.DailyJournal;
import com.ninetydays.entity.User;
import com.ninetydays.exception.ResourceNotFoundException;
import com.ninetydays.repository.ChallengeRepository;
import com.ninetydays.repository.DailyJournalRepository;
import com.ninetydays.service.ActivityLogService;
import com.ninetydays.service.AuthService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/journals")
public class JournalController {

    private final DailyJournalRepository journalRepository;
    private final ChallengeRepository challengeRepository;
    private final AuthService authService;
    private final ActivityLogService activityLogService;
    private final com.ninetydays.service.ProductEventService productEventService;

    public JournalController(DailyJournalRepository journalRepository,
                             ChallengeRepository challengeRepository,
                             AuthService authService,
                             ActivityLogService activityLogService,
                             com.ninetydays.service.ProductEventService productEventService) {
        this.journalRepository = journalRepository;
        this.challengeRepository = challengeRepository;
        this.authService = authService;
        this.activityLogService = activityLogService;
        this.productEventService = productEventService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getAll() {
        User user = authService.getCurrentUser();
        List<Map<String, Object>> list = journalRepository.findByUserIdOrderByJournalDateDescCreatedAtDesc(user.getId())
                .stream().map(this::toMap).collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.ok(list));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<Map<String, Object>>> create(@RequestBody Map<String, Object> req) {
        User user = authService.getCurrentUser();
        DailyJournal j = new DailyJournal();
        j.setUser(user);
        j.setJournalDate(req.get("journalDate") != null ? LocalDate.parse(String.valueOf(req.get("journalDate"))) : LocalDate.now());
        j.setMood(req.get("mood") != null ? String.valueOf(req.get("mood")) : "Motivated");
        j.setExperience(req.get("experience") != null ? String.valueOf(req.get("experience")) : "");
        j.setAchieved(req.get("achieved") != null ? String.valueOf(req.get("achieved")) : "");
        j.setLearned(req.get("learned") != null ? String.valueOf(req.get("learned")) : "");
        j.setImproveTomorrow(req.get("improveTomorrow") != null ? String.valueOf(req.get("improveTomorrow")) : "");
        if (req.get("challengeId") != null && !String.valueOf(req.get("challengeId")).isEmpty()) {
            Long chId = Long.valueOf(String.valueOf(req.get("challengeId")));
            Challenge ch = challengeRepository.findByIdAndUserId(chId, user.getId()).orElse(null);
            j.setChallenge(ch);
        }
        j = journalRepository.save(j);
        activityLogService.log(user, j.getChallenge(), "JOURNAL_ADDED",
                "Added daily journal entry", "Date: " + j.getJournalDate());
        productEventService.track(user.getId(), "JOURNAL_SAVED", "WEB", null);
        return ResponseEntity.ok(ApiResponse.ok("Journal entry saved", toMap(j)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        User user = authService.getCurrentUser();
        DailyJournal j = journalRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Journal entry not found"));
        journalRepository.delete(j);
        return ResponseEntity.ok(ApiResponse.ok("Journal deleted", null));
    }

    private Map<String, Object> toMap(DailyJournal j) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", j.getId());
        map.put("journalDate", j.getJournalDate());
        map.put("mood", j.getMood());
        map.put("experience", j.getExperience());
        map.put("achieved", j.getAchieved());
        map.put("learned", j.getLearned());
        map.put("improveTomorrow", j.getImproveTomorrow());
        map.put("challengeId", j.getChallenge() != null ? j.getChallenge().getId() : null);
        map.put("challengeName", j.getChallenge() != null ? j.getChallenge().getName() : null);
        map.put("createdAt", j.getCreatedAt());
        return map;
    }
}
