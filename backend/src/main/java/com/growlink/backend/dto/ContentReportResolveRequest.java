package com.growlink.backend.dto;

import com.growlink.backend.entity.ReportStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ContentReportResolveRequest(
        @NotNull(message = "Report status is required") ReportStatus status,
        @Size(max = 2000) String resolutionNotes) {}
