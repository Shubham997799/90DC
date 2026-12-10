package com.ninetydays.service;

import com.ninetydays.entity.OutboxEvent;
import com.ninetydays.repository.OutboxEventRepository;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@EnableScheduling
public class OutboxProcessor {

    private final OutboxEventRepository outboxRepository;

    public OutboxProcessor(OutboxEventRepository outboxRepository) {
        this.outboxRepository = outboxRepository;
    }

    @Transactional
    public void enqueue(String eventType, Long aggregateId, String payload) {
        OutboxEvent ev = new OutboxEvent();
        ev.setEventType(eventType);
        ev.setAggregateId(aggregateId);
        ev.setPayload(payload != null ? payload : "{}");
        ev.setStatus("PENDING");
        outboxRepository.save(ev);
    }

    @Scheduled(fixedDelay = 30000)
    @Transactional
    public void processPendingEvents() {
        List<OutboxEvent> batch = outboxRepository
                .findTop50ByStatusAndNextAttemptAtLessThanEqualOrderByCreatedAtAsc("PENDING", LocalDateTime.now());
        for (OutboxEvent ev : batch) {
            try {
                ev.setStatus("PROCESSED");
                outboxRepository.save(ev);
            } catch (Exception ex) {
                int retries = ev.getRetryCount() + 1;
                ev.setRetryCount(retries);
                ev.setLastError(ex.getMessage());
                if (retries >= 5) {
                    ev.setStatus("DEAD_LETTER");
                } else {
                    ev.setNextAttemptAt(LocalDateTime.now().plusMinutes(retries * 2L));
                }
                outboxRepository.save(ev);
            }
        }
    }
}
