package com.ninetydays.service;

import com.ninetydays.entity.ActivityLog;
import com.ninetydays.entity.Challenge;
import com.ninetydays.entity.User;
import com.ninetydays.repository.ActivityLogRepository;
import org.springframework.stereotype.Service;

@Service
public class ActivityLogService {

    private final ActivityLogRepository activityLogRepository;

    public ActivityLogService(ActivityLogRepository activityLogRepository) {
        this.activityLogRepository = activityLogRepository;
    }

    public void log(User user, Challenge challenge, String activityType, String title, String description) {
        ActivityLog log = new ActivityLog();
        log.setUser(user);
        log.setChallenge(challenge);
        log.setActivityType(activityType);
        log.setTitle(title);
        log.setDescription(description);
        activityLogRepository.save(log);
    }
}
