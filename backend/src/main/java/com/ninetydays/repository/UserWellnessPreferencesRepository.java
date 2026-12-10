package com.ninetydays.repository;

import com.ninetydays.entity.UserWellnessPreferences;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface UserWellnessPreferencesRepository extends JpaRepository<UserWellnessPreferences, Long> {
    Optional<UserWellnessPreferences> findByUserId(Long userId);
}
