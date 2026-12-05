package com.growlink.backend.controller;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.Map;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import com.growlink.backend.dto.*;
import com.growlink.backend.entity.*;
import com.growlink.backend.repository.*;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/admin")
@Validated
public class AdminController {
    private final UserRepository users;
    private final UserProfileRepository profiles;
    private final OpportunityRepository opportunities;
    private final MentorshipOfferRepository mentorship;
    private final AdminAuditLogRepository audit;
    private final VerificationRequestRepository verifications;
    private final ContentReportRepository reports;

    public AdminController(UserRepository users, UserProfileRepository profiles, OpportunityRepository opportunities,
            MentorshipOfferRepository mentorship, AdminAuditLogRepository audit,
            VerificationRequestRepository verifications, ContentReportRepository reports) {
        this.users = users; this.profiles = profiles; this.opportunities = opportunities; this.mentorship = mentorship; this.audit = audit; this.verifications = verifications; this.reports = reports;
    }

    @GetMapping("/dashboard/stats")
    public AdminDashboardStats stats() {
        return new AdminDashboardStats(users.count(), users.countByStatus(UserStatus.ACTIVE),
                users.countByStatus(UserStatus.SUSPENDED), profiles.countByVisibility(ProfileVisibility.PUBLIC),
                verifications.countByStatus(VerificationStatus.PENDING), mentorship.count(), opportunities.count(), reports.countByStatus(ReportStatus.OPEN));
    }

    @GetMapping("/dashboard/activity")
    public Map<String, Object> activity() {
        return Map.of("recentUsers", users.findAll(PageRequest.of(0, 8, Sort.by(Sort.Direction.DESC, "createdAt"))).map(AdminUserResponse::from).getContent(),
                "recentAudit", audit.findAllByOrderByCreatedAtDesc(PageRequest.of(0, 10)).getContent());
    }

    @GetMapping("/users")
    public Page<AdminUserResponse> listUsers(@RequestParam(required = false) String q,
            @RequestParam(required = false) UserStatus status, @RequestParam(required = false) LocalDate from,
            @RequestParam(required = false) LocalDate to, @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        if (page < 0 || size < 1 || size > 100 || (from != null && to != null && from.isAfter(to))) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid pagination or date range");
        Instant fromDate = from == null ? null : from.atStartOfDay().toInstant(ZoneOffset.UTC);
        Instant toDate = to == null ? null : to.plusDays(1).atStartOfDay().toInstant(ZoneOffset.UTC);
        String query = q == null || q.isBlank() ? null : q.trim();
        return users.searchAdminUsers(query, status, fromDate, toDate, PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"))).map(AdminUserResponse::from);
    }

    @GetMapping("/users/{id}")
    public AdminUserResponse getUser(@PathVariable Long id) { return AdminUserResponse.from(users.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND))); }

    @PatchMapping("/users/{id}/status")
    @Transactional
    public AdminUserResponse setStatus(@PathVariable Long id, @Valid @RequestBody AdminUserStatusRequest request, Authentication authentication) {
        User user = users.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        if (user.getRole() == UserRole.ADMIN && request.status() != UserStatus.ACTIVE
                && users.findByRoleAndStatus(UserRole.ADMIN, UserStatus.ACTIVE).size() <= 1) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "The last active administrator cannot be suspended");
        }
        if (request.status() == UserStatus.PENDING_APPROVAL) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Use ACTIVE or SUSPENDED for moderation");
        user.setStatus(request.status());
        audit.save(new AdminAuditLog(authentication.getName(), request.status() == UserStatus.SUSPENDED ? "USER_SUSPENDED" : "USER_ACTIVATED", "USER", id.toString(), "Account status changed to " + request.status()));
        return AdminUserResponse.from(user);
    }

    @PatchMapping("/users/{id}/role")
    @Transactional
    public AdminUserResponse setRole(@PathVariable Long id, @Valid @RequestBody AdminUserRoleRequest request, Authentication authentication) {
        User user = users.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        if (user.getRole() == UserRole.ADMIN && request.role() != UserRole.ADMIN
                && users.findByRoleAndStatus(UserRole.ADMIN, UserStatus.ACTIVE).size() <= 1) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "The last active administrator cannot be demoted");
        }
        user.setRole(request.role());
        audit.save(new AdminAuditLog(authentication.getName(), "USER_ROLE_UPDATED", "USER", id.toString(), "Role updated to " + request.role()));
        return AdminUserResponse.from(user);
    }

    @GetMapping("/verifications")
    @Transactional(readOnly = true)
    public Page<VerificationResponse> listVerifications(
            @RequestParam(required = false) VerificationStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        if (page < 0 || size < 1 || size > 100) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid pagination");
        PageRequest pageable = PageRequest.of(page, size);
        Page<VerificationRequest> result = status == null
                ? verifications.findAllByOrderBySubmittedAtDesc(pageable)
                : verifications.findByStatusOrderBySubmittedAtDesc(status, pageable);
        return result.map(VerificationResponse::from);
    }

    @PatchMapping("/verifications/{id}/review")
    @Transactional
    public VerificationResponse reviewVerification(
            @PathVariable Long id,
            @Valid @RequestBody VerificationReviewRequest request,
            Authentication authentication) {
        if (request.status() == VerificationStatus.PENDING) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Select APPROVED, REJECTED, or MORE_INFORMATION_REQUIRED");
        }
        VerificationRequest entity = verifications.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Verification request not found"));
        User reviewer = users.findByEmailIgnoreCase(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        String notes = request.reviewNotes() == null || request.reviewNotes().isBlank() ? null : request.reviewNotes().trim();
        entity.review(request.status(), reviewer, notes);
        audit.save(new AdminAuditLog(
                authentication.getName(),
                "VERIFICATION_" + request.status().name(),
                "VERIFICATION",
                id.toString(),
                "Claim '" + entity.getClaimTitle() + "' marked " + request.status().name()));
        return VerificationResponse.from(entity);
    }

    @GetMapping("/reports")
    @Transactional(readOnly = true)
    public Page<ContentReportResponse> listReports(
            @RequestParam(required = false) ReportStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        if (page < 0 || size < 1 || size > 100) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid pagination");
        PageRequest pageable = PageRequest.of(page, size);
        Page<ContentReport> result = status == null
                ? reports.findAllByOrderByCreatedAtDesc(pageable)
                : reports.findByStatusOrderByCreatedAtDesc(status, pageable);
        return result.map(ContentReportResponse::from);
    }

    @PatchMapping("/reports/{id}/resolve")
    @Transactional
    public ContentReportResponse resolveReport(
            @PathVariable Long id,
            @Valid @RequestBody ContentReportResolveRequest request,
            Authentication authentication) {
        ContentReport report = reports.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Report not found"));
        User admin = users.findByEmailIgnoreCase(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        String notes = request.resolutionNotes() == null || request.resolutionNotes().isBlank() ? null : request.resolutionNotes().trim();
        report.resolve(request.status(), admin, notes);
        audit.save(new AdminAuditLog(
                authentication.getName(),
                "REPORT_" + request.status().name(),
                report.getTargetType().name(),
                report.getTargetId().toString(),
                "Report #" + id + " marked " + request.status().name()));
        return ContentReportResponse.from(report);
    }

    @GetMapping("/audit-logs")
    public Page<AdminAuditLog> logs(@RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "30") int size) {
        if (page < 0 || size < 1 || size > 100) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid pagination");
        return audit.findAllByOrderByCreatedAtDesc(PageRequest.of(page, size));
    }
}
