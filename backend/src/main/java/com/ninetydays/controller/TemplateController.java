package com.ninetydays.controller;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ninetydays.dto.ApiResponse;
import com.ninetydays.dto.ChallengeDtos.ChallengeRequest;
import com.ninetydays.dto.ChallengeDtos.ChallengeResponse;
import com.ninetydays.dto.TaskDtos.TaskRequest;
import com.ninetydays.entity.ChallengeTemplate;
import com.ninetydays.exception.ResourceNotFoundException;
import com.ninetydays.repository.ChallengeTemplateRepository;
import com.ninetydays.service.ChallengeService;
import com.ninetydays.service.TaskService;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/templates")
public class TemplateController {

    private final ChallengeTemplateRepository templateRepository;
    private final ChallengeService challengeService;
    private final TaskService taskService;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public TemplateController(ChallengeTemplateRepository templateRepository,
                              ChallengeService challengeService,
                              TaskService taskService) {
        this.templateRepository = templateRepository;
        this.challengeService = challengeService;
        this.taskService = taskService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getTemplates() {
        List<Map<String, Object>> list = templateRepository.findAll().stream()
                .filter(t -> t.getIsPublished() == null || Boolean.TRUE.equals(t.getIsPublished()))
                .map(t -> {
            Map<String, Object> m = new HashMap<>();
            m.put("id", t.getId());
            m.put("title", t.getTitle());
            m.put("description", t.getDescription());
            m.put("categoryId", t.getCategory().getId());
            m.put("categoryName", t.getCategory().getName());
            m.put("categoryColor", t.getCategory().getColor());
            m.put("durationDays", t.getDurationDays());
            m.put("dailyTarget", t.getDailyTarget());
            m.put("icon", t.getIcon());
            m.put("isPremium", t.getIsPremium());
            m.put("difficulty", t.getDifficulty() != null ? t.getDifficulty() : "BEGINNER");
            m.put("scheduleHint", t.getScheduleHint());
            m.put("equipmentNeeded", t.getEquipmentNeeded());
            m.put("safetyGuidance", t.getSafetyGuidance());
            m.put("xpReward", t.getXpReward() != null ? t.getXpReward() : 250);
            try {
                m.put("tasks", objectMapper.readValue(t.getTasksJson(), new TypeReference<List<String>>() {}));
            } catch (Exception e) {
                m.put("tasks", Collections.emptyList());
            }
            return m;
        }).collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.ok(list));
    }

    @PostMapping("/{id}/launch")
    @Transactional
    public ResponseEntity<ApiResponse<ChallengeResponse>> launchTemplate(@PathVariable Long id,
                                                                         @RequestBody(required = false) Map<String, String> body) {
        ChallengeTemplate tpl = templateRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Template not found"));

        LocalDate startDate = (body != null && body.get("startDate") != null)
                ? LocalDate.parse(body.get("startDate"))
                : LocalDate.now();

        ChallengeRequest req = new ChallengeRequest();
        req.setName(tpl.getTitle());
        req.setDescription(tpl.getDescription());
        req.setCategoryId(tpl.getCategory().getId());
        req.setStartDate(startDate);
        req.setDurationDays(tpl.getDurationDays());
        req.setDailyTarget(tpl.getDailyTarget());
        req.setIcon(tpl.getIcon());
        req.setPersonalGoal("Complete " + tpl.getTitle());

        ChallengeResponse created = challengeService.createChallenge(req);

        try {
            List<String> tasks = objectMapper.readValue(tpl.getTasksJson(), new TypeReference<List<String>>() {});
            for (String title : tasks) {
                TaskRequest tr = new TaskRequest();
                tr.setChallengeId(created.getId());
                tr.setTitle(title);
                tr.setPriority("MEDIUM");
                tr.setIsRecurring(true);
                tr.setRecurrenceType("DAILY");
                tr.setScheduledDate(startDate);
                taskService.createTask(tr);
            }
        } catch (Exception ignored) {
        }

        return ResponseEntity.ok(ApiResponse.ok("Template launched!", challengeService.getChallenge(created.getId())));
    }
}
