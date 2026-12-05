package com.growlink.backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.growlink.backend.dto.VerificationCreateRequest;
import com.growlink.backend.dto.VerificationResponse;
import com.growlink.backend.entity.User;
import com.growlink.backend.entity.UserStatus;
import com.growlink.backend.entity.VerificationRequest;
import com.growlink.backend.entity.VerificationStatus;
import com.growlink.backend.repository.UserRepository;
import com.growlink.backend.repository.VerificationRequestRepository;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/verifications")
@Validated
public class VerificationController {
    private final VerificationRequestRepository verifications;
    private final UserRepository users;

    public VerificationController(VerificationRequestRepository verifications, UserRepository users) {
        this.verifications = verifications;
        this.users = users;
    }

    @GetMapping("/me")
    @Transactional(readOnly = true)
    public List<VerificationResponse> myVerifications(Authentication authentication) {
        return verifications.findByUser_EmailOrderBySubmittedAtDesc(authentication.getName())
                .stream()
                .map(VerificationResponse::from)
                .toList();
    }

    @PostMapping
    @Transactional
    public ResponseEntity<VerificationResponse> submit(@Valid @RequestBody VerificationCreateRequest request,
            Authentication authentication) {
        User user = users.findByEmailIgnoreCase(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        if (user.getStatus() != UserStatus.ACTIVE) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "An active account is required to submit verification claims");
        }
        String claimTitle = request.claimTitle().trim();
        if (verifications.existsByUser_EmailAndClaimTitleIgnoreCaseAndStatus(user.getEmail(), claimTitle, VerificationStatus.PENDING)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "A pending verification request for this claim already exists");
        }
        VerificationRequest entity = new VerificationRequest(
                user,
                request.verificationType(),
                claimTitle,
                request.description().trim(),
                request.evidenceReference() == null || request.evidenceReference().isBlank()
                        ? null
                        : request.evidenceReference().trim());
        return ResponseEntity.status(HttpStatus.CREATED).body(VerificationResponse.from(verifications.save(entity)));
    }
}
