package com.growlink.backend.dto;

import com.growlink.backend.entity.UserStatus;
import jakarta.validation.constraints.NotNull;

public record AdminUserStatusRequest(@NotNull UserStatus status) {}
