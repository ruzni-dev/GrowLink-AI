package com.growlink.backend.dto;

import com.growlink.backend.entity.VerificationType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record VerificationCreateRequest(
        @NotNull(message = "Verification type is required") VerificationType verificationType,
        @NotBlank(message = "Claim title is required") @Size(max = 180) String claimTitle,
        @NotBlank(message = "Description is required") @Size(max = 3000) String description,
        @Size(max = 500) String evidenceReference) {}
