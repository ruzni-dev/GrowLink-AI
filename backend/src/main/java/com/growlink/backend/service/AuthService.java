package com.growlink.backend.service;

import java.security.SecureRandom;
import java.util.Base64;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.growlink.backend.dto.AuthResponse;
import com.growlink.backend.dto.LoginRequest;
import com.growlink.backend.dto.RegisterRequest;
import com.growlink.backend.dto.UserResponse;
import com.growlink.backend.entity.User;
import com.growlink.backend.entity.UserProfile;
import com.growlink.backend.entity.UserRole;
import com.growlink.backend.entity.UserStatus;
import com.growlink.backend.exception.DuplicateEmailException;
import com.growlink.backend.exception.GoogleAuthException;
import com.growlink.backend.repository.UserProfileRepository;
import com.growlink.backend.repository.UserRepository;
import com.growlink.backend.security.JwtService;

@Service
public class AuthService {

    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final GoogleTokenVerifier googleTokenVerifier;
    private final UserProfileRepository userProfileRepository;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            AuthenticationManager authenticationManager,
            JwtService jwtService) {
        this(userRepository, passwordEncoder, authenticationManager, jwtService, null, null);
    }

    @Autowired
    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            AuthenticationManager authenticationManager,
            JwtService jwtService,
            GoogleTokenVerifier googleTokenVerifier,
            UserProfileRepository userProfileRepository) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.googleTokenVerifier = googleTokenVerifier;
        this.userProfileRepository = userProfileRepository;
    }

    @Transactional
    public UserResponse register(RegisterRequest request) {
        String email = request.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new DuplicateEmailException("An account with this email already exists");
        }

        UserRole requestedRole = normalizeRequestedRole(request.role());
        User user = new User();
        user.setFullName(request.fullName().trim());
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(request.password()));
        user.setPhone(blankToNull(request.phone()));
        user.setLocation(request.location().trim());
        user.setRole(UserRole.USER);
        user.setRequestedRole(requestedRole == UserRole.USER ? null : requestedRole);
        user.setStatus(requestedRole == UserRole.USER ? UserStatus.ACTIVE : UserStatus.PENDING_APPROVAL);

        return UserResponse.from(userRepository.save(user));
    }

    public AuthResponse login(LoginRequest request) {
        String email = request.email().trim().toLowerCase();
        Authentication authentication = authenticationManager.authenticate(
                UsernamePasswordAuthenticationToken.unauthenticated(email, request.password()));
        UserDetails principal = (UserDetails) authentication.getPrincipal();
        User user = userRepository.findByEmailIgnoreCase(principal.getUsername()).orElseThrow();
        return new AuthResponse(jwtService.generateToken(principal.getUsername()), "Bearer", jwtService.getExpirationSeconds(), UserResponse.from(user));
    }

    @Transactional
    public AuthResponse loginWithGoogle(String credential) {
        if (googleTokenVerifier == null) {
            throw new GoogleAuthException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Google authentication service is unavailable.");
        }

        GoogleTokenVerifier.GoogleUserClaims claims = googleTokenVerifier.verify(credential);
        String email = claims.email().trim().toLowerCase();

        User user = userRepository.findByEmailIgnoreCase(email).orElse(null);
        if (user != null) {
            if (user.getStatus() == UserStatus.SUSPENDED) {
                throw new GoogleAuthException(HttpStatus.UNAUTHORIZED, "This account has been suspended.");
            }
            syncGooglePicture(user, claims.pictureUrl(), false);
        } else {
            user = new User();
            user.setFullName(resolveFullName(claims.fullName(), email));
            user.setEmail(email);
            user.setPassword(passwordEncoder.encode(generateRandomSecret()));
            user.setLocation("Vavuniya");
            user.setRole(UserRole.USER);
            user.setStatus(UserStatus.ACTIVE);
            user = userRepository.save(user);
            syncGooglePicture(user, claims.pictureUrl(), true);
        }

        String jwt = jwtService.generateToken(user.getEmail());
        return new AuthResponse(jwt, "Bearer", jwtService.getExpirationSeconds(), UserResponse.from(user));
    }

    public UserResponse currentUser(String email) {
        return userRepository.findByEmailIgnoreCase(email)
                .map(UserResponse::from)
                .orElseThrow(() -> new IllegalStateException("Authenticated user no longer exists"));
    }

    public void logout() {
        // JWT access tokens are stateless. The client must discard its in-memory token.
    }

    private void syncGooglePicture(User user, String pictureUrl, boolean createIfMissing) {
        if (userProfileRepository == null || pictureUrl == null || pictureUrl.isBlank() || pictureUrl.length() > 500) {
            return;
        }
        UserProfile profile = userProfileRepository.findByUser_Email(user.getEmail()).orElse(null);
        if (profile == null) {
            if (!createIfMissing) {
                return;
            }
            profile = new UserProfile();
            profile.setUser(user);
            profile.setLocation(user.getLocation());
            profile.setProfileImage(pictureUrl.trim());
            userProfileRepository.save(profile);
            return;
        }
        if (profile.getProfileImage() == null || profile.getProfileImage().isBlank()) {
            profile.setProfileImage(pictureUrl.trim());
            userProfileRepository.save(profile);
        }
    }

    private String resolveFullName(String name, String email) {
        String candidate = name == null || name.isBlank() ? email.substring(0, email.indexOf('@')) : name.trim();
        return candidate.length() > 120 ? candidate.substring(0, 120) : candidate;
    }

    private String generateRandomSecret() {
        byte[] bytes = new byte[32];
        SECURE_RANDOM.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private UserRole normalizeRequestedRole(UserRole role) {
        if (role == null || role == UserRole.ADMIN) {
            return UserRole.USER;
        }
        return role;
    }

    private String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
