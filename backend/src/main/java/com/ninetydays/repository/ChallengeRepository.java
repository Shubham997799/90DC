package com.ninetydays.repository;

import com.ninetydays.entity.Challenge;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ChallengeRepository extends JpaRepository<Challenge, Long> {
    List<Challenge> findByUserIdOrderByCreatedAtDesc(Long userId);
    List<Challenge> findByUserIdAndStatusOrderByCreatedAtDesc(Long userId, String status);
    Optional<Challenge> findByIdAndUserId(Long id, Long userId);
    long countByUserIdAndStatus(Long userId, String status);
}
