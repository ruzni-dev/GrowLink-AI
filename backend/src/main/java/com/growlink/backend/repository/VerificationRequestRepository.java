package com.growlink.backend.repository;

import java.util.Collection;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import com.growlink.backend.entity.VerificationRequest;
import com.growlink.backend.entity.VerificationStatus;

public interface VerificationRequestRepository extends JpaRepository<VerificationRequest, Long> {
    long countByStatus(VerificationStatus status);

    List<VerificationRequest> findByUser_EmailOrderBySubmittedAtDesc(String email);

    List<VerificationRequest> findByUser_IdInAndStatusOrderByReviewedAtDesc(Collection<Long> userIds, VerificationStatus status);

    Page<VerificationRequest> findByStatusOrderBySubmittedAtDesc(VerificationStatus status, Pageable pageable);

    Page<VerificationRequest> findAllByOrderBySubmittedAtDesc(Pageable pageable);

    boolean existsByUser_EmailAndClaimTitleIgnoreCaseAndStatus(String email, String claimTitle, VerificationStatus status);
}
