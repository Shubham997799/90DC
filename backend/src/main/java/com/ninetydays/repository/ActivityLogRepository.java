package com.ninetydays.repository;

import com.ninetydays.entity.ActivityLog;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ActivityLogRepository extends JpaRepository<ActivityLog, Long> {
    List<ActivityLog> findTop100ByUserIdOrderByCreatedAtDesc(Long userId);
    List<ActivityLog> findTop15ByUserIdOrderByCreatedAtDesc(Long userId);
}
