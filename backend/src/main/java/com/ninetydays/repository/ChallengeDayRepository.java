package com.ninetydays.repository;

import com.ninetydays.entity.ChallengeDay;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface ChallengeDayRepository extends JpaRepository<ChallengeDay, Long> {
    List<ChallengeDay> findByChallengeIdOrderByDayNumberAsc(Long challengeId);
    Optional<ChallengeDay> findByChallengeIdAndDayNumber(Long challengeId, Integer dayNumber);
    Optional<ChallengeDay> findByChallengeIdAndCalendarDate(Long challengeId, LocalDate calendarDate);
    List<ChallengeDay> findByUserIdAndIsRestDayTrue(Long userId);
}
