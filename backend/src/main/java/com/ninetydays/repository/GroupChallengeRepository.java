package com.ninetydays.repository;

import com.ninetydays.entity.GroupChallenge;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface GroupChallengeRepository extends JpaRepository<GroupChallenge, Long> {
    List<GroupChallenge> findByGroupIdOrderByCreatedAtDesc(Long groupId);
}
