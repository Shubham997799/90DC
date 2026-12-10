package com.ninetydays.repository;

import com.ninetydays.entity.ModerationReport;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ModerationReportRepository extends JpaRepository<ModerationReport, Long> {
    List<ModerationReport> findAllByOrderByCreatedAtDesc();
    long countByStatus(String status);
}
