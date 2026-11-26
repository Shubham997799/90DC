package com.ninetydays.controller;

import com.ninetydays.dto.ApiResponse;
import com.ninetydays.dto.TaskDtos.*;
import com.ninetydays.service.TaskService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    private final TaskService taskService;

    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<TaskResponse>>> getTasks(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(required = false) Long challengeId) {
        return ResponseEntity.ok(ApiResponse.ok(taskService.getTasksForDate(date, challengeId)));
    }

    @GetMapping("/history")
    public ResponseEntity<ApiResponse<List<TaskResponse>>> getHistory(
            @RequestParam(required = false) Long challengeId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        return ResponseEntity.ok(ApiResponse.ok(taskService.getTaskHistory(challengeId, startDate, endDate)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<TaskResponse>> create(@Valid @RequestBody TaskRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Task added", taskService.createTask(request)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<TaskResponse>> update(@PathVariable Long id,
                                                            @Valid @RequestBody TaskRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Task updated", taskService.updateTask(id, request)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        taskService.deleteTask(id);
        return ResponseEntity.ok(ApiResponse.ok("Task deleted", null));
    }

    @PatchMapping("/{id}/complete")
    public ResponseEntity<ApiResponse<TaskResponse>> complete(
            @PathVariable Long id,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(ApiResponse.ok("Task completed!", taskService.updateCompletionStatus(id, date, "COMPLETED")));
    }

    @PatchMapping("/{id}/pending")
    public ResponseEntity<ApiResponse<TaskResponse>> markPending(
            @PathVariable Long id,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(ApiResponse.ok("Task marked pending", taskService.updateCompletionStatus(id, date, "PENDING")));
    }

    @PatchMapping("/{id}/skip")
    public ResponseEntity<ApiResponse<TaskResponse>> skip(
            @PathVariable Long id,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(ApiResponse.ok("Task skipped", taskService.updateCompletionStatus(id, date, "SKIPPED")));
    }
}
