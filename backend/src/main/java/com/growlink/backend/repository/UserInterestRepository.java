package com.growlink.backend.repository;

import java.util.List;
import java.util.Optional;
import java.util.Collection;
import org.springframework.data.jpa.repository.JpaRepository;
import com.growlink.backend.entity.UserInterest;

public interface UserInterestRepository extends JpaRepository<UserInterest, Long> {
    List<UserInterest> findByUser_EmailOrderByInterestNameAsc(String email);
    Optional<UserInterest> findByUser_EmailAndInterestId(String email, Long interestId);
    void deleteByUser_Email(String email);
    List<UserInterest> findByUser_IdInOrderByInterestNameAsc(Collection<Long> userIds);
}
