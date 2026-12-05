package com.growlink.backend.dto;

import java.time.Instant;
import java.time.LocalDate;

import com.growlink.backend.entity.VolunteerParticipationStatus;

public record CommunityVolunteerResponse(
        Long id,
        Long serviceId,
        String serviceTitle,
        String organizationName,
        String location,
        LocalDate serviceDate,
        VolunteerParticipationStatus status,
        int hoursContributed,
        String note,
        Instant joinedAt) {}
