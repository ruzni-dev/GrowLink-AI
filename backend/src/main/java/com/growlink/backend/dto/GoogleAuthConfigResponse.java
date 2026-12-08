package com.growlink.backend.dto;

public record GoogleAuthConfigResponse(
        boolean enabled,
        String clientId) {
}
