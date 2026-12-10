package com.ninetydays.repository;

import com.ninetydays.entity.ProductEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDateTime;
import java.util.List;

public interface ProductEventRepository extends JpaRepository<ProductEvent, Long> {
    @Query("SELECT pe.eventName, COUNT(pe) FROM ProductEvent pe WHERE pe.createdAt >= :since GROUP BY pe.eventName ORDER BY COUNT(pe) DESC")
    List<Object[]> countByEventNameSince(@Param("since") LocalDateTime since);

    long countByEventNameAndCreatedAtAfter(String eventName, LocalDateTime since);
}
