package com.ninetydays.service;

import com.ninetydays.repository.EmailDeliveryLogRepository;
import com.ninetydays.repository.EmailVerificationTokenRepository;
import com.ninetydays.repository.GroupInvitationRepository;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Component
public class EmailCleanupScheduler {

    private final EmailVerificationTokenRepository tokenRepository;
    private final GroupInvitationRepository invitationRepository;
    private final EmailDeliveryLogRepository deliveryLogRepository;

    public EmailCleanupScheduler(EmailVerificationTokenRepository tokenRepository,
                                 GroupInvitationRepository invitationRepository,
                                 EmailDeliveryLogRepository deliveryLogRepository) {
        this.tokenRepository = tokenRepository;
        this.invitationRepository = invitationRepository;
        this.deliveryLogRepository = deliveryLogRepository;
    }

    @Scheduled(cron = "0 0 3 * * *")
    @Transactional
    public void cleanupExpiredTokensAndLogs() {
        LocalDateTime now = LocalDateTime.now();
        tokenRepository.deleteByExpiresAtBefore(now.minusDays(1));
        invitationRepository.deleteByExpiresAtBeforeAndStatusNot(now.minusDays(7), "ACCEPTED");
        deliveryLogRepository.deleteByCreatedAtBefore(now.minusDays(30));
    }
}
