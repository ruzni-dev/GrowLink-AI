package com.growlink.backend.dto;

import com.growlink.backend.entity.VerificationStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record VerificationReviewRequest(
        @NotNull(message = "Review decision is required") VerificationStatus status,
        @Size(max = 2000) String reviewNotes) {}
