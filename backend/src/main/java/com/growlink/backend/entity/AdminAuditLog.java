package com.growlink.backend.entity;

import java.time.Instant;
import jakarta.persistence.*;

@Entity
@Table(name = "admin_audit_logs", indexes = @Index(name = "idx_admin_audit_timestamp", columnList = "created_at"))
public class AdminAuditLog {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(nullable = false, length = 255) private String administratorEmail;
    @Column(nullable = false, length = 60) private String actionType;
    @Column(nullable = false, length = 60) private String targetType;
    @Column(nullable = false, length = 80) private String targetId;
    @Column(nullable = false, length = 1000) private String description;
    @Column(name = "created_at", nullable = false, updatable = false) private Instant createdAt;
    protected AdminAuditLog() {}
    public AdminAuditLog(String admin, String action, String type, String target, String description) {
        this.administratorEmail = admin; this.actionType = action; this.targetType = type; this.targetId = target; this.description = description; this.createdAt = Instant.now();
    }
    public Long getId() { return id; } public String getAdministratorEmail() { return administratorEmail; }
    public String getActionType() { return actionType; } public String getTargetType() { return targetType; }
    public String getTargetId() { return targetId; } public String getDescription() { return description; }
    public Instant getCreatedAt() { return createdAt; }
}
