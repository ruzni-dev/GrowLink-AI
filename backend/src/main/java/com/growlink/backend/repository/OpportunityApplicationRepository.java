package com.growlink.backend.repository;

import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import com.growlink.backend.entity.OpportunityApplication;
import com.growlink.backend.entity.OpportunityApplicationStatus;

public interface OpportunityApplicationRepository extends JpaRepository<OpportunityApplication, Long> {
    Optional<OpportunityApplication> findByUser_EmailAndOpportunityId(String email, Long opportunityId);
    boolean existsByUser_EmailAndOpportunityId(String email, Long opportunityId);
    Page<OpportunityApplication> findByUser_Email(String email, Pageable pageable);
    Page<OpportunityApplication> findByUser_EmailAndStatus(String email, OpportunityApplicationStatus status, Pageable pageable);
    Optional<OpportunityApplication> findByIdAndUser_Email(Long id, String email);
}