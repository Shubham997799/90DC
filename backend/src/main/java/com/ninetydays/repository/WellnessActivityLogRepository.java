package com.ninetydays.repository;

import com.ninetydays.entity.WellnessActivityLog;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface WellnessActivityLogRepository extends JpaRepository<WellnessActivityLog, Long> {
    Optional<WellnessActivityLog> findByUserIdAndLogDate(Long userId, LocalDate logDate);
    List<WellnessActivityLog> findTop14ByUserIdOrderByLogDateDesc(Long userId);
}
