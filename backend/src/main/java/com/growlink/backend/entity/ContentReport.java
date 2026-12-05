package com.growlink.backend.entity;

import java.time.Instant;
import jakarta.persistence.*;

@Entity
@Table(name="content_reports", indexes={@Index(name="idx_report_status_created", columnList="status, created_at"), @Index(name="idx_report_target", columnList="target_type, target_id")})
public class ContentReport {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @ManyToOne(optional=false, fetch=FetchType.LAZY) @JoinColumn(name="reporter_id", nullable=false) private User reporter;
    @Enumerated(EnumType.STRING) @Column(name="target_type", nullable=false, length=32) private ReportTargetType targetType;
    @Column(name="target_id", nullable=false) private Long targetId;
    @Column(nullable=false, length=80) private String reason;
    @Column(length=3000) private String description;
    @Enumerated(EnumType.STRING) @Column(nullable=false, length=24) private ReportStatus status=ReportStatus.OPEN;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="assigned_admin") private User assignedAdmin;
    @Column(length=2000) private String resolutionNotes;
    @Column(name="created_at", nullable=false, updatable=false) private Instant createdAt;
    @Column(name="updated_at", nullable=false) private Instant updatedAt;
    private Instant resolvedAt;
    @PrePersist void onCreate(){createdAt=Instant.now();updatedAt=createdAt;} @PreUpdate void onUpdate(){updatedAt=Instant.now();}
    protected ContentReport() {}
    public ContentReport(User reporter, ReportTargetType targetType, Long targetId, String reason, String description) {
        this.reporter = reporter;
        this.targetType = targetType;
        this.targetId = targetId;
        this.reason = reason;
        this.description = description;
        this.status = ReportStatus.OPEN;
    }
    public void resolve(ReportStatus nextStatus, User admin, String notes) {
        this.status = nextStatus;
        this.assignedAdmin = admin;
        this.resolutionNotes = notes;
        if (nextStatus == ReportStatus.RESOLVED || nextStatus == ReportStatus.DISMISSED) {
            this.resolvedAt = Instant.now();
        }
    }
    public Long getId(){return id;} public User getReporter(){return reporter;} public ReportTargetType getTargetType(){return targetType;} public Long getTargetId(){return targetId;} public String getReason(){return reason;} public String getDescription(){return description;} public ReportStatus getStatus(){return status;} public User getAssignedAdmin(){return assignedAdmin;} public String getResolutionNotes(){return resolutionNotes;} public Instant getCreatedAt(){return createdAt;} public Instant getUpdatedAt(){return updatedAt;} public Instant getResolvedAt(){return resolvedAt;}
}
