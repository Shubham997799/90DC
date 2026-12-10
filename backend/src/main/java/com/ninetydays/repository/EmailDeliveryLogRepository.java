package com.ninetydays.repository;

import com.ninetydays.entity.EmailDeliveryLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface EmailDeliveryLogRepository extends JpaRepository<EmailDeliveryLog, Long> {
    Optional<EmailDeliveryLog> findTopByRecipientEmailAndEmailTypeOrderByCreatedAtDesc(String recipientEmail, String emailType);
    Optional<EmailDeliveryLog> findByProviderMessageId(String providerMessageId);
    List<EmailDeliveryLog> findTop30ByOrderByCreatedAtDesc();
    long countByStatus(String status);
    long deleteByCreatedAtBefore(LocalDateTime cutoff);
}
