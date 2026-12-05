package com.growlink.backend.dto;

import jakarta.validation.constraints.Size;

public record CommunityVolunteerRequest(@Size(max = 1000) String note) {}
