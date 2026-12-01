package com.ninetydays.repository;

import com.ninetydays.entity.ChallengeTask;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface ChallengeTaskRepository extends JpaRepository<ChallengeTask, Long> {
    @Query("SELECT t FROM ChallengeTask t JOIN FETCH t.challenge c JOIN FETCH c.category WHERE t.challenge.id = :challengeId AND t.user.id = :userId AND t.isActive = true ORDER BY t.createdAt ASC")
    List<ChallengeTask> findByChallengeIdAndUserIdAndIsActiveTrueOrderByCreatedAtAsc(@Param("challengeId") Long challengeId, @Param("userId") Long userId);

    @Query("SELECT t FROM ChallengeTask t JOIN FETCH t.challenge c JOIN FETCH c.category WHERE t.user.id = :userId AND t.isActive = true ORDER BY t.scheduledTime ASC, t.createdAt ASC")
    List<ChallengeTask> findByUserIdAndIsActiveTrueOrderByScheduledTimeAscCreatedAtAsc(@Param("userId") Long userId);

    Optional<ChallengeTask> findByIdAndUserId(Long id, Long userId);
}
