package com.growlink.backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.growlink.backend.dto.ContentReportCreateRequest;
import com.growlink.backend.dto.ContentReportResponse;
import com.growlink.backend.entity.ContentReport;
import com.growlink.backend.entity.User;
import com.growlink.backend.entity.UserStatus;
import com.growlink.backend.repository.ContentReportRepository;
import com.growlink.backend.repository.UserRepository;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/reports")
@Validated
public class ReportController {
    private final ContentReportRepository reports;
    private final UserRepository users;

    public ReportController(ContentReportRepository reports, UserRepository users) {
        this.reports = reports;
        this.users = users;
    }

    @GetMapping("/me")
    @Transactional(readOnly = true)
    public List<ContentReportResponse> myReports(Authentication authentication) {
        return reports.findByReporter_EmailOrderByCreatedAtDesc(authentication.getName())
                .stream()
                .map(ContentReportResponse::from)
                .toList();
    }

    @PostMapping
    @Transactional
    public ResponseEntity<ContentReportResponse> submit(@Valid @RequestBody ContentReportCreateRequest request,
            Authentication authentication) {
        User reporter = users.findByEmailIgnoreCase(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        if (reporter.getStatus() != UserStatus.ACTIVE) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "An active account is required to submit reports");
        }
        ContentReport report = new ContentReport(
                reporter,
                request.targetType(),
                request.targetId(),
                request.reason().trim(),
                request.description() == null || request.description().isBlank() ? null : request.description().trim());
        return ResponseEntity.status(HttpStatus.CREATED).body(ContentReportResponse.from(reports.save(report)));
    }
}
