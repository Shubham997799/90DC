package com.ninetydays.repository;

import com.ninetydays.entity.GroupMembership;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface GroupMembershipRepository extends JpaRepository<GroupMembership, Long> {
    @Query("SELECT gm FROM GroupMembership gm JOIN FETCH gm.group g JOIN FETCH g.owner WHERE gm.user.id = :userId ORDER BY gm.joinedAt DESC")
    List<GroupMembership> findByUserIdWithGroup(@Param("userId") Long userId);

    List<GroupMembership> findByGroupIdOrderByJoinedAtAsc(Long groupId);
    Optional<GroupMembership> findByGroupIdAndUserId(Long groupId, Long userId);
    long countByGroupId(Long groupId);
    boolean existsByGroupIdAndUserId(Long groupId, Long userId);
}
