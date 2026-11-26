package com.ninetydays.repository;

import com.ninetydays.entity.ChallengeTask;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ChallengeTaskRepository extends JpaRepository<ChallengeTask, Long> {
    List<ChallengeTask> findByChallengeIdAndUserIdAndIsActiveTrueOrderByCreatedAtAsc(Long challengeId, Long userId);
    List<ChallengeTask> findByUserIdAndIsActiveTrueOrderByScheduledTimeAscCreatedAtAsc(Long userId);
    Optional<ChallengeTask> findByIdAndUserId(Long id, Long userId);
}
