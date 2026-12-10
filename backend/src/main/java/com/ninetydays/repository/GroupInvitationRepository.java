package com.ninetydays.repository;

import com.ninetydays.entity.GroupInvitation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface GroupInvitationRepository extends JpaRepository<GroupInvitation, Long> {
    Optional<GroupInvitation> findByTokenHash(String tokenHash);
    Optional<GroupInvitation> findByGroupIdAndInviteeEmailIgnoreCaseAndStatus(Long groupId, String inviteeEmail, String status);
    List<GroupInvitation> findByGroupIdOrderByCreatedAtDesc(Long groupId);
    long countByInviterIdAndCreatedAtAfter(Long inviterId, LocalDateTime after);
    long deleteByExpiresAtBeforeAndStatusNot(LocalDateTime cutoff, String status);
}
