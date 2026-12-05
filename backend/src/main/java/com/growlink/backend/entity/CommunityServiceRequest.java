package com.growlink.backend.entity;

import java.time.Instant;
import java.time.LocalDate;
import java.util.LinkedHashSet;
import java.util.Set;

import jakarta.persistence.*;

@Entity
@Table(name = "community_services", indexes = {
        @Index(name = "idx_community_service_status_date", columnList = "status, service_date"),
        @Index(name = "idx_community_service_location", columnList = "location")
})
public class CommunityServiceRequest {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 180)
    private String title;

    @Column(nullable = false, length = 4000)
    private String description;

    @Column(nullable = false, length = 160)
    private String organizationName;

    @Column(nullable = false, length = 60)
    private String category;

    @Column(nullable = false, length = 160)
    private String location;

    private LocalDate serviceDate;

    @Column(nullable = false)
    private int volunteersNeeded = 10;

    @Column(nullable = false)
    private int estimatedHours = 4;

    @ElementCollection
    @CollectionTable(name = "community_service_skills", joinColumns = @JoinColumn(name = "service_id", nullable = false))
    @Column(name = "skill", nullable = false, length = 100)
    private Set<String> requiredSkills = new LinkedHashSet<>();

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private CommunityServiceStatus status = CommunityServiceStatus.OPEN;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by", nullable = false)
    private User createdBy;

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    @Column(nullable = false)
    private Instant updatedAt;

    @PrePersist
    void onCreate() {
        Instant now = Instant.now();
        createdAt = now;
        updatedAt = now;
    }

    @PreUpdate
    void onUpdate() {
        updatedAt = Instant.now();
    }

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public String getOrganizationName() { return organizationName; }
    public String getCategory() { return category; }
    public String getLocation() { return location; }
    public LocalDate getServiceDate() { return serviceDate; }
    public int getVolunteersNeeded() { return volunteersNeeded; }
    public int getEstimatedHours() { return estimatedHours; }
    public Set<String> getRequiredSkills() { return requiredSkills; }
    public CommunityServiceStatus getStatus() { return status; }
    public User getCreatedBy() { return createdBy; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }

    public void setTitle(String title) { this.title = title; }
    public void setDescription(String description) { this.description = description; }
    public void setOrganizationName(String organizationName) { this.organizationName = organizationName; }
    public void setCategory(String category) { this.category = category; }
    public void setLocation(String location) { this.location = location; }
    public void setServiceDate(LocalDate serviceDate) { this.serviceDate = serviceDate; }
    public void setVolunteersNeeded(int volunteersNeeded) { this.volunteersNeeded = volunteersNeeded; }
    public void setEstimatedHours(int estimatedHours) { this.estimatedHours = estimatedHours; }
    public void setRequiredSkills(Set<String> requiredSkills) { this.requiredSkills = requiredSkills; }
    public void setStatus(CommunityServiceStatus status) { this.status = status; }
    public void setCreatedBy(User createdBy) { this.createdBy = createdBy; }
}
