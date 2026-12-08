package com.growlink.backend.controller;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.growlink.backend.dto.AuthResponse;
import com.growlink.backend.dto.GoogleAuthConfigResponse;
import com.growlink.backend.dto.GoogleLoginRequest;
import com.growlink.backend.dto.LoginRequest;
import com.growlink.backend.dto.RegisterRequest;
import com.growlink.backend.dto.UserResponse;
import com.growlink.backend.service.AuthService;
import com.growlink.backend.service.HttpGoogleTokenVerifier;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
@Validated
public class AuthController {

    private final AuthService authService;
    private final HttpGoogleTokenVerifier googleTokenVerifier;

    public AuthController(AuthService authService, HttpGoogleTokenVerifier googleTokenVerifier) {
        this.authService = authService;
        this.googleTokenVerifier = googleTokenVerifier;
    }

    @PostMapping("/register")
    ResponseEntity<UserResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.register(request));
    }

    @PostMapping("/login")
    AuthResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }

    @GetMapping("/google/config")
    GoogleAuthConfigResponse googleConfig() {
        return new GoogleAuthConfigResponse(
                googleTokenVerifier.isConfigured(),
                googleTokenVerifier.getClientId());
    }

    @PostMapping("/google")
    AuthResponse loginWithGoogle(@Valid @RequestBody GoogleLoginRequest request) {
        return authService.loginWithGoogle(request.credential());
    }

    @GetMapping("/me")
    UserResponse me(Authentication authentication) {
        return authService.currentUser(authentication.getName());
    }

    @PostMapping("/logout")
    Map<String, String> logout() {
        authService.logout();
        return Map.of("message", "Logged out. Discard the access token on the client.");
    }
}
