package com.ninetydays.repository;

import com.ninetydays.entity.GroupReaction;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface GroupReactionRepository extends JpaRepository<GroupReaction, Long> {
    Optional<GroupReaction> findByGroupCompletionIdAndUserId(Long gcId, Long userId);
    List<GroupReaction> findByGroupCompletionIdIn(List<Long> gcIds);
}
