package com.growlink.backend.repository;

import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import com.growlink.backend.entity.SavedOpportunity;

public interface SavedOpportunityRepository extends JpaRepository<SavedOpportunity, Long> {
    Optional<SavedOpportunity> findByUser_EmailIgnoreCaseAndOpportunityId(String email, Long opportunityId);
    boolean existsByUser_EmailIgnoreCaseAndOpportunityId(String email, Long opportunityId);
    void deleteByUser_EmailIgnoreCaseAndOpportunityId(String email, Long opportunityId);
    Page<SavedOpportunity> findByUser_EmailIgnoreCase(String email, Pageable pageable);
}