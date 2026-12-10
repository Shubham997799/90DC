package com.ninetydays.config;

import com.ninetydays.entity.*;
import com.ninetydays.repository.*;
import com.ninetydays.service.StreakAndAchievementService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@Component
public class DemoDataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final ChallengeCategoryRepository categoryRepository;
    private final ChallengeRepository challengeRepository;
    private final ChallengeTaskRepository taskRepository;
    private final TaskCompletionRepository completionRepository;
    private final ChallengeDayRepository challengeDayRepository;
    private final DailyJournalRepository journalRepository;
    private final NotificationRepository notificationRepository;
    private final UserSettingsRepository settingsRepository;
    private final ActivityLogRepository activityLogRepository;
    private final PasswordEncoder passwordEncoder;
    private final StreakAndAchievementService streakService;

    @org.springframework.beans.factory.annotation.Value("${app.demo.seed-enabled:true}")
    private boolean demoSeedEnabled;

    public DemoDataSeeder(UserRepository userRepository,
                          ChallengeCategoryRepository categoryRepository,
                          ChallengeRepository challengeRepository,
                          ChallengeTaskRepository taskRepository,
                          TaskCompletionRepository completionRepository,
                          ChallengeDayRepository challengeDayRepository,
                          DailyJournalRepository journalRepository,
                          NotificationRepository notificationRepository,
                          UserSettingsRepository settingsRepository,
                          ActivityLogRepository activityLogRepository,
                          PasswordEncoder passwordEncoder,
                          StreakAndAchievementService streakService) {
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
        this.challengeRepository = challengeRepository;
        this.taskRepository = taskRepository;
        this.completionRepository = completionRepository;
        this.challengeDayRepository = challengeDayRepository;
        this.journalRepository = journalRepository;
        this.notificationRepository = notificationRepository;
        this.settingsRepository = settingsRepository;
        this.activityLogRepository = activityLogRepository;
        this.passwordEncoder = passwordEncoder;
        this.streakService = streakService;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (!userRepository.existsByEmail("admin@90days.app")) {
            User admin = new User();
            admin.setFullName("90DC Super Admin");
            admin.setUsername("superadmin");
            admin.setEmail("admin@90days.app");
            admin.setPasswordHash(passwordEncoder.encode("Admin@123"));
            admin.setRole("SUPER_ADMIN");
            admin.setEmailVerified(true);
            admin.setEmailVerifiedAt(LocalDateTime.now());
            admin.setOnboardingCompleted(true);
            admin.setPlanTier("TEAM");
            admin = userRepository.save(admin);
            UserSettings adminSettings = new UserSettings();
            adminSettings.setUser(admin);
            settingsRepository.save(adminSettings);
        }

        if (!demoSeedEnabled) {
            return;
        }

        if (userRepository.existsByEmail("demo@90days.app")) {
            userRepository.findByEmail("demo@90days.app").ifPresent(u -> {
                if (u.getUsername() == null) {
                    u.setUsername("alexrivera");
                    u.setXpPoints(1250);
                    u.setLevelNum(6);
                    u.setEmailVerified(true);
                    u.setOnboardingCompleted(true);
                    userRepository.save(u);
                }
            });
            return;
        }

        User demo = new User();
        demo.setFullName("Alex Rivera");
        demo.setUsername("alexrivera");
        demo.setEmail("demo@90days.app");
        demo.setPasswordHash(passwordEncoder.encode("Demo@123"));
        demo.setEmailVerified(true);
        demo.setEmailVerifiedAt(LocalDateTime.now());
        demo.setXpPoints(1250);
        demo.setLevelNum(6);
        demo.setOnboardingCompleted(true);
        demo.setBio("Full-stack engineer on a 90-day mission to level up coding, fitness, and deep focus.");
        demo.setThemePreference("light");
        demo = userRepository.save(demo);

        UserSettings settings = new UserSettings();
        settings.setUser(demo);
        settingsRepository.save(settings);

        ChallengeCategory codingCat = categoryRepository.findByNameIgnoreCase("Coding")
                .orElseGet(() -> categoryRepository.findAll().get(0));
        ChallengeCategory fitnessCat = categoryRepository.findByNameIgnoreCase("Fitness")
                .orElseGet(() -> categoryRepository.findAll().get(0));

        LocalDate today = LocalDate.now();
        LocalDate startDate1 = today.minusDays(23); // Day 24 of 90

        Challenge devChallenge = new Challenge();
        devChallenge.setUser(demo);
        devChallenge.setCategory(codingCat);
        devChallenge.setName("Become a Better Developer – 90 Days");
        devChallenge.setDescription("Daily deliberate practice in Java, Spring Boot, SQL, system design, and algorithmic thinking.");
        devChallenge.setPersonalGoal("Ship 3 production-grade apps & master backend architecture");
        devChallenge.setDailyTarget(4);
        devChallenge.setIcon("Code2");
        devChallenge.setStartDate(startDate1);
        devChallenge.setDurationDays(90);
        devChallenge.setEndDate(startDate1.plusDays(89));
        devChallenge.setStatus("ACTIVE");
        devChallenge = challengeRepository.save(devChallenge);

        List<ChallengeDay> days1 = new ArrayList<>();
        for (int i = 1; i <= 90; i++) {
            ChallengeDay d = new ChallengeDay();
            d.setChallenge(devChallenge);
            d.setUser(demo);
            d.setDayNumber(i);
            d.setCalendarDate(startDate1.plusDays(i - 1L));
            d.setIsRestDay(i == 7 || i == 14 || i == 21);
            if (i == 7 || i == 14) d.setNotes("Scheduled recovery & weekly review day.");
            days1.add(d);
        }
        challengeDayRepository.saveAll(days1);

        List<ChallengeTask> devTasks = Arrays.asList(
                createTask(devChallenge, demo, "Code for 2 hours", "Build features in Spring Boot & React", "Coding", "HIGH", "09:00", startDate1),
                createTask(devChallenge, demo, "Practice SQL queries", "Solve 5 complex joins & indexing exercises", "Database", "MEDIUM", "14:00", startDate1),
                createTask(devChallenge, demo, "Solve one coding problem", "Data structures & algorithms practice", "Algorithms", "HIGH", "18:00", startDate1),
                createTask(devChallenge, demo, "Read technical documentation", "30 mins reading official docs or engineering blogs", "Learning", "LOW", "20:30", startDate1)
        );
        devTasks = taskRepository.saveAll(devTasks);

        // Second active challenge
        LocalDate startDate2 = today.minusDays(11);
        Challenge fitChallenge = new Challenge();
        fitChallenge.setUser(demo);
        fitChallenge.setCategory(fitnessCat);
        fitChallenge.setName("Morning Strength & Conditioning");
        fitChallenge.setDescription("Build a consistent morning workout and hydration habit for 90 days.");
        fitChallenge.setPersonalGoal("Complete 90 morning workouts without skipping 2 days in a row");
        fitChallenge.setDailyTarget(2);
        fitChallenge.setIcon("Dumbbell");
        fitChallenge.setStartDate(startDate2);
        fitChallenge.setDurationDays(90);
        fitChallenge.setEndDate(startDate2.plusDays(89));
        fitChallenge.setStatus("ACTIVE");
        fitChallenge = challengeRepository.save(fitChallenge);

        List<ChallengeDay> days2 = new ArrayList<>();
        for (int i = 1; i <= 90; i++) {
            ChallengeDay d = new ChallengeDay();
            d.setChallenge(fitChallenge);
            d.setUser(demo);
            d.setDayNumber(i);
            d.setCalendarDate(startDate2.plusDays(i - 1L));
            d.setIsRestDay(false);
            days2.add(d);
        }
        challengeDayRepository.saveAll(days2);

        List<ChallengeTask> fitTasks = Arrays.asList(
                createTask(fitChallenge, demo, "Exercise for 30 minutes", "Strength training or brisk cardio", "Fitness", "HIGH", "07:00", startDate2),
                createTask(fitChallenge, demo, "Drink 3L of water", "Track hydration throughout the day", "Health", "MEDIUM", "12:00", startDate2)
        );
        fitTasks = taskRepository.saveAll(fitTasks);

        // Seed 23 days of realistic completions for devChallenge
        List<TaskCompletion> completions = new ArrayList<>();
        for (int i = 0; i < 23; i++) {
            LocalDate d = startDate1.plusDays(i);
            int dayNum = i + 1;
            if (dayNum == 7 || dayNum == 14 || dayNum == 21) continue; // rest days
            int tasksToComplete = (dayNum == 5 || dayNum == 12 || dayNum == 19) ? 2 : 4; // partial vs full
            for (int tIdx = 0; tIdx < tasksToComplete; tIdx++) {
                TaskCompletion tc = new TaskCompletion();
                tc.setTask(devTasks.get(tIdx));
                tc.setChallenge(devChallenge);
                tc.setUser(demo);
                tc.setScheduledDate(d);
                tc.setStatus("COMPLETED");
                tc.setCompletedAt(d.atTime(18, 30));
                completions.add(tc);
            }
        }
        // Seed 11 days for fitChallenge
        for (int i = 0; i < 11; i++) {
            LocalDate d = startDate2.plusDays(i);
            for (ChallengeTask ft : fitTasks) {
                TaskCompletion tc = new TaskCompletion();
                tc.setTask(ft);
                tc.setChallenge(fitChallenge);
                tc.setUser(demo);
                tc.setScheduledDate(d);
                tc.setStatus("COMPLETED");
                tc.setCompletedAt(d.atTime(8, 15));
                completions.add(tc);
            }
        }
        completionRepository.saveAll(completions);

        // Seed journals
        DailyJournal j1 = new DailyJournal();
        j1.setUser(demo);
        j1.setChallenge(devChallenge);
        j1.setJournalDate(today.minusDays(1));
        j1.setMood("Energized");
        j1.setExperience("Deep work session felt effortless today after morning workout.");
        j1.setAchieved("Finished REST API authentication and Flyway schema design.");
        j1.setLearned("How JWT stateless filters integrate cleanly with Spring Security.");
        j1.setImproveTomorrow("Start SQL practice earlier in the afternoon.");
        journalRepository.save(j1);

        // Seed notifications & activity logs
        Notification n1 = new Notification();
        n1.setUser(demo);
        n1.setTitle("Day 24 in Progress!");
        n1.setMessage("You're 24 days into Become a Better Developer – 90 Days. Keep showing up!");
        n1.setType("MILESTONE");
        notificationRepository.save(n1);

        ActivityLog log1 = new ActivityLog();
        log1.setUser(demo);
        log1.setChallenge(devChallenge);
        log1.setActivityType("CHALLENGE_CREATED");
        log1.setTitle("Started challenge: Become a Better Developer – 90 Days");
        log1.setDescription("90-day journey");
        activityLogRepository.save(log1);

        streakService.evaluateAndUnlock(demo);
    }

    private ChallengeTask createTask(Challenge ch, User u, String title, String desc, String cat, String prio, String time, LocalDate start) {
        ChallengeTask t = new ChallengeTask();
        t.setChallenge(ch);
        t.setUser(u);
        t.setTitle(title);
        t.setDescription(desc);
        t.setCategory(cat);
        t.setPriority(prio);
        t.setScheduledDate(start);
        t.setScheduledTime(time);
        t.setIsRecurring(true);
        t.setRecurrenceType("DAILY");
        t.setIsActive(true);
        return t;
    }
}
