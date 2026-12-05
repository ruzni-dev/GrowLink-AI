package com.growlink.backend.dto;

import java.time.Instant;
import com.growlink.backend.entity.User;
import com.growlink.backend.entity.UserRole;
import com.growlink.backend.entity.UserStatus;

public record AdminUserResponse(Long id, String fullName, String email, String location,
        UserRole role, UserStatus status, Instant createdAt) {
    public static AdminUserResponse from(User user) { return new AdminUserResponse(user.getId(), user.getFullName(), user.getEmail(), user.getLocation(), user.getRole(), user.getStatus(), user.getCreatedAt()); }
}
