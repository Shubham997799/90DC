package com.ninetydays.service;

import com.ninetydays.entity.ProductEvent;
import com.ninetydays.repository.ProductEventRepository;
import org.springframework.stereotype.Service;

import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;

@Service
public class ProductEventService {

    private static final Set<String> ALLOWED_EVENTS = new HashSet<>(Arrays.asList(
            "USER_REGISTERED", "USER_LOGIN", "ADMIN_LOGIN", "ONBOARDING_COMPLETED",
            "CHALLENGE_CREATED", "CHALLENGE_STARTED", "TASK_CREATED", "TASK_COMPLETED",
            "TASK_SKIPPED", "JOURNAL_SAVED", "CALENDAR_VIEWED", "ANALYTICS_VIEWED",
            "FRIEND_REQUEST_SENT", "GROUP_CREATED", "GROUP_CHALLENGE_JOINED",
            "BADGE_UNLOCKED", "NOTIFICATION_OPENED"
    ));

    private final ProductEventRepository eventRepository;

    public ProductEventService(ProductEventRepository eventRepository) {
        this.eventRepository = eventRepository;
    }

    public void track(Long userId, String eventName, String source, String safeMetadataJson) {
        if (eventName == null) return;
        String clean = eventName.trim().toUpperCase();
        if (!ALLOWED_EVENTS.contains(clean)) return;

        ProductEvent ev = new ProductEvent();
        ev.setUserId(userId);
        ev.setEventName(clean);
        ev.setEventSource(source != null ? source : "WEB");
        ev.setMetadataJson(safeMetadataJson);
        eventRepository.save(ev);
    }
}
