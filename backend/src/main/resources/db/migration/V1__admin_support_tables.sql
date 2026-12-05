-- Additive Phase 13 support tables. Safe on an existing GrowLink schema.
CREATE TABLE IF NOT EXISTS admin_audit_logs (
    id BIGINT NOT NULL AUTO_INCREMENT,
    administrator_email VARCHAR(255) NOT NULL,
    action_type VARCHAR(60) NOT NULL,
    target_type VARCHAR(60) NOT NULL,
    target_id VARCHAR(80) NOT NULL,
    description VARCHAR(1000) NOT NULL,
    created_at TIMESTAMP(6) NOT NULL,
    PRIMARY KEY (id),
    INDEX idx_admin_audit_timestamp (created_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS verification_requests (
    id BIGINT NOT NULL AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    verification_type VARCHAR(32) NOT NULL,
    claim_title VARCHAR(180) NOT NULL,
    description VARCHAR(3000) NOT NULL,
    evidence_reference VARCHAR(500),
    status VARCHAR(32) NOT NULL,
    reviewed_by BIGINT,
    review_notes VARCHAR(2000),
    submitted_at TIMESTAMP(6) NOT NULL,
    reviewed_at TIMESTAMP(6),
    PRIMARY KEY (id),
    INDEX idx_verification_status_submitted (status, submitted_at),
    INDEX idx_verification_user (user_id),
    CONSTRAINT fk_verification_user FOREIGN KEY (user_id) REFERENCES users(id),
    CONSTRAINT fk_verification_reviewer FOREIGN KEY (reviewed_by) REFERENCES users(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS content_reports (
    id BIGINT NOT NULL AUTO_INCREMENT,
    reporter_id BIGINT NOT NULL,
    target_type VARCHAR(32) NOT NULL,
    target_id BIGINT NOT NULL,
    reason VARCHAR(80) NOT NULL,
    description VARCHAR(3000),
    status VARCHAR(24) NOT NULL,
    assigned_admin BIGINT,
    resolution_notes VARCHAR(2000),
    created_at TIMESTAMP(6) NOT NULL,
    updated_at TIMESTAMP(6) NOT NULL,
    resolved_at TIMESTAMP(6),
    PRIMARY KEY (id),
    INDEX idx_report_status_created (status, created_at),
    INDEX idx_report_target (target_type, target_id),
    CONSTRAINT fk_report_reporter FOREIGN KEY (reporter_id) REFERENCES users(id),
    CONSTRAINT fk_report_assigned_admin FOREIGN KEY (assigned_admin) REFERENCES users(id)
) ENGINE=InnoDB;
