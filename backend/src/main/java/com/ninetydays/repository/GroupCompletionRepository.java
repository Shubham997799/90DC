package com.ninetydays.repository;

import com.ninetydays.entity.GroupCompletion;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface GroupCompletionRepository extends JpaRepository<GroupCompletion, Long> {
    Optional<GroupCompletion> findByGroupChallengeIdAndUserIdAndCompletionDate(Long gcId, Long userId, LocalDate date);
    List<GroupCompletion> findByGroupChallengeIdOrderByCompletionDateDesc(Long gcId);
    List<GroupCompletion> findByGroupChallengeIdAndCompletionDate(Long gcId, LocalDate date);
}
