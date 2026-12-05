package com.growlink.backend.dto;

import java.time.LocalDate;
import java.util.Set;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CommunityServiceCreateRequest(
        @NotBlank(message = "Title is required") @Size(max = 180) String title,
        @NotBlank(message = "Description is required") @Size(max = 4000) String description,
        @NotBlank(message = "Organization name is required") @Size(max = 160) String organizationName,
        @NotBlank(message = "Category is required") @Size(max = 60) String category,
        @NotBlank(message = "Location is required") @Size(max = 160) String location,
        LocalDate serviceDate,
        @Min(1) @Max(500) int volunteersNeeded,
        @Min(1) @Max(200) int estimatedHours,
        Set<String> requiredSkills) {}
