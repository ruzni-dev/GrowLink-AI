package com.growlink.backend.dto;

import java.time.Instant;
import com.growlink.backend.entity.VerificationRequest;
import com.growlink.backend.entity.VerificationStatus;
import com.growlink.backend.entity.VerificationType;

public record VerificationResponse(
        Long id,
        Long userId,
        String userName,
        String userEmail,
        VerificationType verificationType,
        String claimTitle,
        String description,
        String evidenceReference,
        VerificationStatus status,
        String reviewNotes,
        Instant submittedAt,
        Instant reviewedAt) {
    public static VerificationResponse from(VerificationRequest request) {
        return new VerificationResponse(
                request.getId(),
                request.getUser().getId(),
                request.getUser().getFullName(),
                request.getUser().getEmail(),
                request.getVerificationType(),
                request.getClaimTitle(),
                request.getDescription(),
                request.getEvidenceReference(),
                request.getStatus(),
                request.getReviewNotes(),
                request.getSubmittedAt(),
                request.getReviewedAt());
    }
}
