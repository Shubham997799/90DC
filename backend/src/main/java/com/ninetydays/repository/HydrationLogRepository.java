package com.ninetydays.repository;

import com.ninetydays.entity.HydrationLog;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface HydrationLogRepository extends JpaRepository<HydrationLog, Long> {
    Optional<HydrationLog> findByUserIdAndLogDate(Long userId, LocalDate logDate);
    List<HydrationLog> findTop7ByUserIdOrderByLogDateDesc(Long userId);
}
