package com.growlink.backend.service;

public interface GoogleTokenVerifier {

    record GoogleUserClaims(
            String subject,
            String email,
            boolean emailVerified,
            String fullName,
            String pictureUrl) {
    }

    GoogleUserClaims verify(String idToken);
}
