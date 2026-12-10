package com.ninetydays.repository;

import com.ninetydays.entity.GroupMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface GroupMessageRepository extends JpaRepository<GroupMessage, Long> {
    List<GroupMessage> findTop50ByGroupIdOrderByCreatedAtDesc(Long groupId);
}
