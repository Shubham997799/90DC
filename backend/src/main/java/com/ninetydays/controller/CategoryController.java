package com.ninetydays.controller;

import com.ninetydays.dto.ApiResponse;
import com.ninetydays.entity.ChallengeCategory;
import com.ninetydays.repository.ChallengeCategoryRepository;
import com.ninetydays.service.CacheService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Collections;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class CategoryController {

    private final ChallengeCategoryRepository categoryRepository;
    private final CacheService cacheService;

    public CategoryController(ChallengeCategoryRepository categoryRepository, CacheService cacheService) {
        this.categoryRepository = categoryRepository;
        this.cacheService = cacheService;
    }

    @GetMapping("/categories")
    public ResponseEntity<ApiResponse<List<ChallengeCategory>>> getCategories() {
        List<ChallengeCategory> categories = cacheService.getOrLoad("categories:all", 3600, categoryRepository::findAll);
        return ResponseEntity.ok(ApiResponse.ok(categories));
    }

    @GetMapping("/health")
    public ResponseEntity<ApiResponse<Map<String, String>>> health() {
        return ResponseEntity.ok(ApiResponse.ok(Collections.singletonMap("status", "UP")));
    }
}
