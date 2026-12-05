package com.growlink.backend.dto;

import com.growlink.backend.entity.UserRole;
import jakarta.validation.constraints.NotNull;

public record AdminUserRoleRequest(@NotNull(message = "Role is required") UserRole role) {}
