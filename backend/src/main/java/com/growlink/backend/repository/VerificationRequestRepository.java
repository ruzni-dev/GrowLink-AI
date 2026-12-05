package com.growlink.backend.repository;
import org.springframework.data.jpa.repository.JpaRepository;
import com.growlink.backend.entity.VerificationRequest;
import com.growlink.backend.entity.VerificationStatus;
public interface VerificationRequestRepository extends JpaRepository<VerificationRequest,Long> { long countByStatus(VerificationStatus status); }
