package com.growlink.backend.repository;

import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import com.growlink.backend.entity.OpportunityApplication;
import com.growlink.backend.entity.OpportunityApplicationStatus;

public interface OpportunityApplicationRepository extends JpaRepository<OpportunityApplication, Long> {
    Optional<OpportunityApplication> findByUser_EmailIgnoreCaseAndOpportunityId(String email, Long opportunityId);
    boolean existsByUser_EmailIgnoreCaseAndOpportunityId(String email, Long opportunityId);
    Page<OpportunityApplication> findByUser_EmailIgnoreCase(String email, Pageable pageable);
    Page<OpportunityApplication> findByUser_EmailIgnoreCaseAndStatus(String email, OpportunityApplicationStatus status, Pageable pageable);
    Optional<OpportunityApplication> findByIdAndUser_EmailIgnoreCase(Long id, String email);
}