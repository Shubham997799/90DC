package com.ninetydays.repository;

import com.ninetydays.entity.Friendship;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface FriendshipRepository extends JpaRepository<Friendship, Long> {
    @Query("SELECT f FROM Friendship f WHERE (f.requester.id = :u1 AND f.addressee.id = :u2) OR (f.requester.id = :u2 AND f.addressee.id = :u1)")
    Optional<Friendship> findBetween(@Param("u1") Long u1, @Param("u2") Long u2);

    @Query("SELECT f FROM Friendship f WHERE (f.requester.id = :userId OR f.addressee.id = :userId) AND f.status = :status")
    List<Friendship> findForUserByStatus(@Param("userId") Long userId, @Param("status") String status);

    List<Friendship> findByAddresseeIdAndStatus(Long addresseeId, String status);
    long countByStatus(String status);
}
