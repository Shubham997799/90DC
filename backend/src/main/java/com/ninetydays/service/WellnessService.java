package com.ninetydays.service;

import com.ninetydays.entity.*;
import com.ninetydays.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class WellnessService {

    private final WellnessActivityLogRepository activityRepository;
    private final HydrationLogRepository hydrationRepository;
    private final MealLogRepository mealLogRepository;
    private final MealPlanTemplateRepository mealTemplateRepository;
    private final UserWellnessPreferencesRepository prefsRepository;
    private final AuthService authService;
    private final ProductEventService eventService;

    public WellnessService(WellnessActivityLogRepository activityRepository,
                           HydrationLogRepository hydrationRepository,
                           MealLogRepository mealLogRepository,
                           MealPlanTemplateRepository mealTemplateRepository,
                           UserWellnessPreferencesRepository prefsRepository,
                           AuthService authService,
                           ProductEventService eventService) {
        this.activityRepository = activityRepository;
        this.hydrationRepository = hydrationRepository;
        this.mealLogRepository = mealLogRepository;
        this.mealTemplateRepository = mealTemplateRepository;
        this.prefsRepository = prefsRepository;
        this.authService = authService;
        this.eventService = eventService;
    }

    @Transactional
    public Map<String, Object> getActivityOverview() {
        User user = authService.getCurrentUser();
        LocalDate today = LocalDate.now();
        UserWellnessPreferences prefs = getOrCreatePrefs(user);
        List<WellnessActivityLog> logs = activityRepository.findTop14ByUserIdOrderByLogDateDesc(user.getId());
        WellnessActivityLog todayLog = logs.stream().filter(l -> today.equals(l.getLogDate())).findFirst().orElse(null);

        Map<String, Object> res = new HashMap<>();
        res.put("stepGoal", prefs.getDailyStepGoal());
        res.put("today", todayLog != null ? toActivityMap(todayLog) : emptyActivityMap(today));
        res.put("history", logs.stream().map(this::toActivityMap).collect(Collectors.toList()));
        res.put("dataSourceNote", "Manually logged activity. Native device sync (Android Health Connect / Apple Health) is on the integration roadmap.");
        return res;
    }

    @Transactional
    public Map<String, Object> logActivity(Map<String, Object> req) {
        User user = authService.getCurrentUser();
        LocalDate date = req.get("logDate") != null ? LocalDate.parse(String.valueOf(req.get("logDate"))) : LocalDate.now();

        WellnessActivityLog log = activityRepository.findByUserIdAndLogDate(user.getId(), date)
                .orElseGet(() -> {
                    WellnessActivityLog w = new WellnessActivityLog();
                    w.setUser(user);
                    w.setLogDate(date);
                    return w;
                });

        if (req.get("steps") != null) log.setSteps(Math.max(0, Integer.parseInt(String.valueOf(req.get("steps")))));
        if (req.get("distanceKm") != null) log.setDistanceKm(Math.max(0.0, Double.parseDouble(String.valueOf(req.get("distanceKm")))));
        if (req.get("activeMinutes") != null) log.setActiveMinutes(Math.max(0, Integer.parseInt(String.valueOf(req.get("activeMinutes")))));
        if (req.get("workoutType") != null) log.setWorkoutType(String.valueOf(req.get("workoutType")));
        if (req.get("workoutDurationMinutes") != null) log.setWorkoutDurationMinutes(Math.max(0, Integer.parseInt(String.valueOf(req.get("workoutDurationMinutes")))));
        if (req.get("meditationMinutes") != null) log.setMeditationMinutes(Math.max(0, Integer.parseInt(String.valueOf(req.get("meditationMinutes")))));
        if (req.get("stretchingMinutes") != null) log.setStretchingMinutes(Math.max(0, Integer.parseInt(String.valueOf(req.get("stretchingMinutes")))));
        if (req.get("notes") != null) log.setNotes(String.valueOf(req.get("notes")));
        log.setSourceType("MANUAL");
        log = activityRepository.save(log);

        eventService.track(user.getId(), "TASK_COMPLETED", "WELLNESS_ACTIVITY", null);
        return toActivityMap(log);
    }

    @Transactional
    public Map<String, Object> getHydrationOverview() {
        User user = authService.getCurrentUser();
        LocalDate today = LocalDate.now();
        UserWellnessPreferences prefs = getOrCreatePrefs(user);
        HydrationLog todayLog = hydrationRepository.findByUserIdAndLogDate(user.getId(), today).orElse(null);
        List<HydrationLog> recent = hydrationRepository.findTop7ByUserIdOrderByLogDateDesc(user.getId());

        Map<String, Object> res = new HashMap<>();
        res.put("todayWaterMl", todayLog != null ? todayLog.getWaterMl() : 0);
        res.put("targetMl", todayLog != null ? todayLog.getTargetMl() : prefs.getDailyWaterGoalMl());
        res.put("history", recent.stream().map(h -> {
            Map<String, Object> m = new HashMap<>();
            m.put("logDate", h.getLogDate());
            m.put("waterMl", h.getWaterMl());
            m.put("targetMl", h.getTargetMl());
            return m;
        }).collect(Collectors.toList()));
        return res;
    }

    @Transactional
    public Map<String, Object> logHydration(int addMl, LocalDate date) {
        User user = authService.getCurrentUser();
        LocalDate targetDate = date != null ? date : LocalDate.now();
        UserWellnessPreferences prefs = getOrCreatePrefs(user);
        HydrationLog log = hydrationRepository.findByUserIdAndLogDate(user.getId(), targetDate)
                .orElseGet(() -> {
                    HydrationLog h = new HydrationLog();
                    h.setUser(user);
                    h.setLogDate(targetDate);
                    h.setWaterMl(0);
                    h.setTargetMl(prefs.getDailyWaterGoalMl());
                    return h;
                });
        log.setWaterMl(Math.max(0, log.getWaterMl() + addMl));
        log = hydrationRepository.save(log);
        Map<String, Object> res = new HashMap<>();
        res.put("logDate", log.getLogDate());
        res.put("todayWaterMl", log.getWaterMl());
        res.put("targetMl", log.getTargetMl());
        return res;
    }

    @Transactional
    public Map<String, Object> getNutritionOverview(String dietaryType) {
        User user = authService.getCurrentUser();
        UserWellnessPreferences prefs = getOrCreatePrefs(user);
        String filter = (dietaryType != null && !dietaryType.trim().isEmpty())
                ? dietaryType.trim().toUpperCase()
                : prefs.getDietaryPreference();

        List<MealPlanTemplate> ideas = "ALL".equals(filter)
                ? mealTemplateRepository.findAll()
                : mealTemplateRepository.findByDietaryTypeIgnoreCase(filter);

        List<MealLog> recentMeals = mealLogRepository.findTop20ByUserIdOrderByLogDateDescCreatedAtDesc(user.getId());

        Map<String, Object> res = new HashMap<>();
        res.put("dietaryPreference", prefs.getDietaryPreference());
        res.put("mealIdeas", ideas);
        res.put("recentMeals", recentMeals.stream().map(m -> {
            Map<String, Object> mm = new HashMap<>();
            mm.put("id", m.getId());
            mm.put("logDate", m.getLogDate());
            mm.put("mealSlot", m.getMealSlot());
            mm.put("title", m.getTitle());
            mm.put("foodGroups", m.getFoodGroups());
            mm.put("dietaryType", m.getDietaryType());
            return mm;
        }).collect(Collectors.toList()));
        res.put("guidanceNotice", "Guideline-informed meal ideas based on published ICMR-NIN Dietary Guidelines for Indians 2024 and WHO Healthy Diet recommendations. Provided for general wellness education, not medical diagnosis or therapeutic diet treatment.");
        return res;
    }

    @Transactional
    public Map<String, Object> logMeal(Map<String, Object> req) {
        User user = authService.getCurrentUser();
        MealLog m = new MealLog();
        m.setUser(user);
        m.setLogDate(req.get("logDate") != null ? LocalDate.parse(String.valueOf(req.get("logDate"))) : LocalDate.now());
        m.setMealSlot(String.valueOf(req.getOrDefault("mealSlot", "LUNCH")).toUpperCase());
        m.setTitle(String.valueOf(req.get("title")).trim());
        m.setFoodGroups(req.get("foodGroups") != null ? String.valueOf(req.get("foodGroups")) : "");
        m.setDietaryType(req.get("dietaryType") != null ? String.valueOf(req.get("dietaryType")) : "VEGETARIAN");
        m.setNotes(req.get("notes") != null ? String.valueOf(req.get("notes")) : "");
        m = mealLogRepository.save(m);

        Map<String, Object> res = new HashMap<>();
        res.put("id", m.getId());
        res.put("title", m.getTitle());
        res.put("mealSlot", m.getMealSlot());
        return res;
    }

    @Transactional
    public Map<String, Object> getPreferences() {
        User user = authService.getCurrentUser();
        return toPrefsMap(getOrCreatePrefs(user));
    }

    @Transactional
    public Map<String, Object> updatePreferences(Map<String, Object> req) {
        User user = authService.getCurrentUser();
        UserWellnessPreferences p = getOrCreatePrefs(user);
        if (req.get("dietaryPreference") != null) p.setDietaryPreference(String.valueOf(req.get("dietaryPreference")).toUpperCase());
        if (req.get("regionalCuisine") != null) p.setRegionalCuisine(String.valueOf(req.get("regionalCuisine")));
        if (req.get("allergies") != null) p.setAllergies(String.valueOf(req.get("allergies")));
        if (req.get("dailyStepGoal") != null) p.setDailyStepGoal(Math.max(1000, Integer.parseInt(String.valueOf(req.get("dailyStepGoal")))));
        if (req.get("dailyWaterGoalMl") != null) p.setDailyWaterGoalMl(Math.max(500, Integer.parseInt(String.valueOf(req.get("dailyWaterGoalMl")))));
        if (req.get("difficultyLevel") != null) p.setDifficultyLevel(String.valueOf(req.get("difficultyLevel")).toUpperCase());
        if (req.get("wellnessGoals") != null) p.setWellnessGoals(String.valueOf(req.get("wellnessGoals")));
        p = prefsRepository.save(p);
        return toPrefsMap(p);
    }

    private UserWellnessPreferences getOrCreatePrefs(User user) {
        return prefsRepository.findByUserId(user.getId()).orElseGet(() -> {
            UserWellnessPreferences p = new UserWellnessPreferences();
            p.setUser(user);
            return prefsRepository.save(p);
        });
    }

    private Map<String, Object> toPrefsMap(UserWellnessPreferences p) {
        Map<String, Object> m = new HashMap<>();
        m.put("dietaryPreference", p.getDietaryPreference());
        m.put("regionalCuisine", p.getRegionalCuisine());
        m.put("allergies", p.getAllergies());
        m.put("dailyStepGoal", p.getDailyStepGoal());
        m.put("dailyWaterGoalMl", p.getDailyWaterGoalMl());
        m.put("difficultyLevel", p.getDifficultyLevel());
        m.put("wellnessGoals", p.getWellnessGoals());
        return m;
    }

    private Map<String, Object> toActivityMap(WellnessActivityLog w) {
        Map<String, Object> m = new HashMap<>();
        m.put("logDate", w.getLogDate());
        m.put("steps", w.getSteps());
        m.put("distanceKm", w.getDistanceKm());
        m.put("activeMinutes", w.getActiveMinutes());
        m.put("workoutType", w.getWorkoutType());
        m.put("workoutDurationMinutes", w.getWorkoutDurationMinutes());
        m.put("meditationMinutes", w.getMeditationMinutes());
        m.put("stretchingMinutes", w.getStretchingMinutes());
        m.put("sourceType", w.getSourceType());
        m.put("notes", w.getNotes());
        return m;
    }

    private Map<String, Object> emptyActivityMap(LocalDate date) {
        Map<String, Object> m = new HashMap<>();
        m.put("logDate", date);
        m.put("steps", 0);
        m.put("distanceKm", 0.0);
        m.put("activeMinutes", 0);
        m.put("workoutType", "");
        m.put("workoutDurationMinutes", 0);
        m.put("meditationMinutes", 0);
        m.put("stretchingMinutes", 0);
        m.put("sourceType", "MANUAL");
        m.put("notes", "");
        return m;
    }
}
