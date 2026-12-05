package com.growlink.backend.dto;

public record AdminDashboardStats(long totalUsers, long activeUsers, long suspendedUsers,
        long publicProfiles, long pendingVerifications, long mentorshipOffers, long opportunities,
        long pendingReports) {}
