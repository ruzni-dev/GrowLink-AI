package com.growlink.backend.dto;

import java.util.List;

public record LearningPathwayResponse(
        String id,
        String title,
        String domain,
        String level,
        int estimatedHours,
        String summary,
        List<String> coreSkills,
        List<String> milestones,
        long availableMentors,
        long relatedOpportunities) {}
