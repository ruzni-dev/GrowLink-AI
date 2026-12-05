package com.growlink.backend.dto;

import com.growlink.backend.entity.ReportTargetType;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ContentReportCreateRequest(
        @NotNull(message = "Target type is required") ReportTargetType targetType,
        @NotNull(message = "Target id is required") @Min(1) Long targetId,
        @NotBlank(message = "Reason is required") @Size(max = 80) String reason,
        @Size(max = 3000) String description) {}
