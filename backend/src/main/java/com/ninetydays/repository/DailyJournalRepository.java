package com.ninetydays.repository;

import com.ninetydays.entity.DailyJournal;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface DailyJournalRepository extends JpaRepository<DailyJournal, Long> {
    List<DailyJournal> findByUserIdOrderByJournalDateDescCreatedAtDesc(Long userId);
    Optional<DailyJournal> findByIdAndUserId(Long id, Long userId);
}
