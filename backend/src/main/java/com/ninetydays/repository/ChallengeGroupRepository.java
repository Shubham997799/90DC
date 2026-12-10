package com.ninetydays.repository;

import com.ninetydays.entity.ChallengeGroup;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface ChallengeGroupRepository extends JpaRepository<ChallengeGroup, Long> {
    Optional<ChallengeGroup> findByInviteCode(String inviteCode);
}
