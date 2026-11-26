package com.ninetydays.repository;

import com.ninetydays.entity.TaskCompletion;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface TaskCompletionRepository extends JpaRepository<TaskCompletion, Long> {
    Optional<TaskCompletion> findByTaskIdAndScheduledDate(Long taskId, LocalDate scheduledDate);
    List<TaskCompletion> findByUserIdAndScheduledDateBetween(Long userId, LocalDate start, LocalDate end);
    List<TaskCompletion> findByChallengeIdAndScheduledDateBetween(Long challengeId, LocalDate start, LocalDate end);
    List<TaskCompletion> findByUserIdAndScheduledDate(Long userId, LocalDate scheduledDate);
    List<TaskCompletion> findByUserIdAndStatus(Long userId, String status);
    long countByUserIdAndStatus(Long userId, String status);
    long countByChallengeIdAndStatus(Long challengeId, String status);
}
