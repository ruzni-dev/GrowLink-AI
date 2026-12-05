package com.growlink.backend.entity;

import java.time.Instant;
import jakarta.persistence.*;

@Entity
@Table(name = "community_volunteers",
        uniqueConstraints = @UniqueConstraint(name = "uk_community_volunteer_service_user", columnNames = {"service_id", "user_id"}))
public class CommunityVolunteer {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "service_id", nullable = false)
    private CommunityServiceRequest service;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User volunteer;

    @Column(length = 1000)
    private String note;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private VolunteerParticipationStatus status = VolunteerParticipationStatus.REGISTERED;

    @Column(nullable = false)
    private int hoursContributed = 0;

    @Column(nullable = false, updatable = false)
    private Instant joinedAt;

    @PrePersist
    void onCreate() {
        joinedAt = Instant.now();
    }

    public Long getId() { return id; }
    public CommunityServiceRequest getService() { return service; }
    public User getVolunteer() { return volunteer; }
    public String getNote() { return note; }
    public VolunteerParticipationStatus getStatus() { return status; }
    public int getHoursContributed() { return hoursContributed; }
    public Instant getJoinedAt() { return joinedAt; }

    public void setService(CommunityServiceRequest service) { this.service = service; }
    public void setVolunteer(User volunteer) { this.volunteer = volunteer; }
    public void setNote(String note) { this.note = note; }
    public void setStatus(VolunteerParticipationStatus status) { this.status = status; }
    public void setHoursContributed(int hoursContributed) { this.hoursContributed = hoursContributed; }
}
