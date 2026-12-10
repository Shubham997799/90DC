package com.ninetydays.repository;

import com.ninetydays.entity.TaskCompletion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface TaskCompletionRepository extends JpaRepository<TaskCompletion, Long> {
    Optional<TaskCompletion> findByTaskIdAndScheduledDate(Long taskId, LocalDate scheduledDate);

    @Query("SELECT tc FROM TaskCompletion tc JOIN FETCH tc.task t JOIN FETCH tc.challenge c JOIN FETCH c.category WHERE tc.user.id = :userId AND tc.scheduledDate BETWEEN :start AND :end")
    List<TaskCompletion> findByUserIdAndScheduledDateBetween(@Param("userId") Long userId, @Param("start") LocalDate start, @Param("end") LocalDate end);

    @Query("SELECT tc FROM TaskCompletion tc JOIN FETCH tc.task t JOIN FETCH tc.challenge c JOIN FETCH c.category WHERE tc.challenge.id = :challengeId AND tc.scheduledDate BETWEEN :start AND :end")
    List<TaskCompletion> findByChallengeIdAndScheduledDateBetween(@Param("challengeId") Long challengeId, @Param("start") LocalDate start, @Param("end") LocalDate end);

    @Query("SELECT tc FROM TaskCompletion tc JOIN FETCH tc.task t JOIN FETCH tc.challenge c JOIN FETCH c.category WHERE tc.challenge.id = :challengeId AND tc.user.id = :userId AND tc.scheduledDate BETWEEN :start AND :end")
    List<TaskCompletion> findByChallengeIdAndUserIdAndScheduledDateBetween(@Param("challengeId") Long challengeId, @Param("userId") Long userId, @Param("start") LocalDate start, @Param("end") LocalDate end);

    @Query("SELECT tc FROM TaskCompletion tc JOIN FETCH tc.task t WHERE tc.user.id = :userId AND tc.scheduledDate = :scheduledDate")
    List<TaskCompletion> findByUserIdAndScheduledDate(@Param("userId") Long userId, @Param("scheduledDate") LocalDate scheduledDate);

    @Query("SELECT tc FROM TaskCompletion tc JOIN FETCH tc.task t JOIN FETCH tc.challenge c JOIN FETCH c.category WHERE tc.user.id = :userId")
    List<TaskCompletion> findByUserIdWithDetails(@Param("userId") Long userId);

    List<TaskCompletion> findByUserIdAndStatus(Long userId, String status);
    long countByUserIdAndStatus(Long userId, String status);
    long countByChallengeIdAndStatus(Long challengeId, String status);
}
