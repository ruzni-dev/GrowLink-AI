package com.growlink.backend.dto;

import java.time.Instant;
import java.time.LocalDate;
import java.util.Set;

import com.growlink.backend.entity.CommunityServiceStatus;

public record CommunityServiceResponse(
        Long id,
        String title,
        String description,
        String organizationName,
        String category,
        String location,
        LocalDate serviceDate,
        int volunteersNeeded,
        long volunteersJoined,
        int estimatedHours,
        Set<String> requiredSkills,
        CommunityServiceStatus status,
        String creatorName,
        boolean joinedByCurrentUser,
        boolean createdByCurrentUser,
        Instant createdAt) {}
