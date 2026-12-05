package com.growlink.backend.dto;

public record PublicPlatformStats(
        long publicProfiles,
        long activeMentorshipOffers,
        long publishedOpportunities,
        long verifiedClaims,
        long skillsCatalogCount,
        String primaryHub) {}
