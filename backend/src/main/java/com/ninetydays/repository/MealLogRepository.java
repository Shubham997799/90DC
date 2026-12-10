package com.ninetydays.repository;

import com.ninetydays.entity.MealLog;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface MealLogRepository extends JpaRepository<MealLog, Long> {
    List<MealLog> findByUserIdAndLogDateOrderByCreatedAtAsc(Long userId, LocalDate logDate);
    List<MealLog> findTop20ByUserIdOrderByLogDateDescCreatedAtDesc(Long userId);
}
