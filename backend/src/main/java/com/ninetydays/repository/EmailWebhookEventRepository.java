package com.ninetydays.repository;

import com.ninetydays.entity.EmailWebhookEvent;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EmailWebhookEventRepository extends JpaRepository<EmailWebhookEvent, Long> {
    boolean existsBySvixId(String svixId);
}
