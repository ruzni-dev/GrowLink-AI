package com.growlink.backend.dto;

import java.time.Instant;
import com.growlink.backend.entity.ContentReport;
import com.growlink.backend.entity.ReportStatus;
import com.growlink.backend.entity.ReportTargetType;

public record ContentReportResponse(
        Long id,
        Long reporterId,
        String reporterName,
        String reporterEmail,
        ReportTargetType targetType,
        Long targetId,
        String reason,
        String description,
        ReportStatus status,
        String resolutionNotes,
        Instant createdAt,
        Instant resolvedAt) {
    public static ContentReportResponse from(ContentReport report) {
        return new ContentReportResponse(
                report.getId(),
                report.getReporter().getId(),
                report.getReporter().getFullName(),
                report.getReporter().getEmail(),
                report.getTargetType(),
                report.getTargetId(),
                report.getReason(),
                report.getDescription(),
                report.getStatus(),
                report.getResolutionNotes(),
                report.getCreatedAt(),
                report.getResolvedAt());
    }
}
