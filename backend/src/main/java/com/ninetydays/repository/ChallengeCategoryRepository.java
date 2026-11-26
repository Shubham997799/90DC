package com.ninetydays.repository;

import com.ninetydays.entity.ChallengeCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface ChallengeCategoryRepository extends JpaRepository<ChallengeCategory, Long> {
    Optional<ChallengeCategory> findByNameIgnoreCase(String name);
}
