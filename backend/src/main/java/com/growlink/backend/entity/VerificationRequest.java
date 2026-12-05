package com.growlink.backend.entity;

import java.time.Instant;
import jakarta.persistence.*;

@Entity
@Table(name="verification_requests", indexes={@Index(name="idx_verification_status_submitted", columnList="status, submitted_at"), @Index(name="idx_verification_user", columnList="user_id")})
public class VerificationRequest {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @ManyToOne(optional=false, fetch=FetchType.LAZY) @JoinColumn(name="user_id", nullable=false) private User user;
    @Enumerated(EnumType.STRING) @Column(nullable=false, length=32) private VerificationType verificationType;
    @Column(nullable=false, length=180) private String claimTitle;
    @Column(nullable=false, length=3000) private String description;
    // Opaque identifier in private evidence storage; never a public URL.
    @Column(length=500) private String evidenceReference;
    @Enumerated(EnumType.STRING) @Column(nullable=false, length=32) private VerificationStatus status=VerificationStatus.PENDING;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="reviewed_by") private User reviewedBy;
    @Column(length=2000) private String reviewNotes;
    @Column(name="submitted_at", nullable=false, updatable=false) private Instant submittedAt;
    private Instant reviewedAt;
    @PrePersist void onCreate(){ submittedAt=Instant.now(); }
    protected VerificationRequest() {}
    public VerificationRequest(User user, VerificationType verificationType, String claimTitle, String description, String evidenceReference) {
        this.user = user;
        this.verificationType = verificationType;
        this.claimTitle = claimTitle;
        this.description = description;
        this.evidenceReference = evidenceReference;
        this.status = VerificationStatus.PENDING;
    }
    public Long getId(){return id;} public User getUser(){return user;} public VerificationType getVerificationType(){return verificationType;} public String getClaimTitle(){return claimTitle;} public String getDescription(){return description;} public String getEvidenceReference(){return evidenceReference;} public VerificationStatus getStatus(){return status;} public User getReviewedBy(){return reviewedBy;} public String getReviewNotes(){return reviewNotes;} public Instant getSubmittedAt(){return submittedAt;} public Instant getReviewedAt(){return reviewedAt;}
    public void setUser(User value){user=value;} public void setVerificationType(VerificationType value){verificationType=value;} public void setClaimTitle(String value){claimTitle=value;} public void setDescription(String value){description=value;} public void setEvidenceReference(String value){evidenceReference=value;} public void review(VerificationStatus value, User admin, String notes){status=value;reviewedBy=admin;reviewNotes=notes;reviewedAt=Instant.now();}
}
