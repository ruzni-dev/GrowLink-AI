package com.growlink.backend.service;

import java.math.BigInteger;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.security.KeyFactory;
import java.security.interfaces.RSAPublicKey;
import java.security.spec.RSAPublicKeySpec;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.Collection;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.locks.ReentrantLock;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import com.growlink.backend.exception.GoogleAuthException;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

@Service
public class HttpGoogleTokenVerifier implements GoogleTokenVerifier {

    private static final URI GOOGLE_CERTS_URI = URI.create("https://www.googleapis.com/oauth2/v3/certs");
    private static final Set<String> VALID_ISSUERS = Set.of("https://accounts.google.com", "accounts.google.com");
    private static final Duration KEY_CACHE_TTL = Duration.ofHours(1);

    @FunctionalInterface
    public interface JwksFetcher {
        String fetchJwksJson() throws Exception;
    }

    private final String clientId;
    private final ObjectMapper objectMapper;
    private final JwksFetcher jwksFetcher;
    private final Clock clock;
    private final ReentrantLock cacheLock = new ReentrantLock();

    private volatile Map<String, RSAPublicKey> cachedKeys = Map.of();
    private volatile Instant cacheExpiresAt = Instant.MIN;

    @Autowired
    public HttpGoogleTokenVerifier(
            @Value("${app.google.client-id:}") String clientId,
            ObjectMapper objectMapper) {
        this(clientId, objectMapper, defaultJwksFetcher(), Clock.systemUTC());
    }

    HttpGoogleTokenVerifier(
            String clientId,
            ObjectMapper objectMapper,
            JwksFetcher jwksFetcher,
            Clock clock) {
        this.clientId = clientId == null ? "" : clientId.trim();
        this.objectMapper = objectMapper;
        this.jwksFetcher = jwksFetcher;
        this.clock = clock;
    }

    public boolean isConfigured() {
        return !clientId.isEmpty();
    }

    public String getClientId() {
        return isConfigured() ? clientId : null;
    }

    @Override
    public GoogleUserClaims verify(String idToken) {
        if (!isConfigured()) {
            throw new GoogleAuthException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Google sign-in is not configured on the server yet. Set GOOGLE_CLIENT_ID to enable it.");
        }
        if (idToken == null || idToken.isBlank()) {
            throw new GoogleAuthException(HttpStatus.BAD_REQUEST, "Google credential token is required.");
        }

        String[] parts = idToken.split("\\.");
        if (parts.length != 3) {
            throw new GoogleAuthException(HttpStatus.UNAUTHORIZED, "Invalid Google sign-in token.");
        }

        String keyId = extractKeyId(parts[0]);
        RSAPublicKey publicKey = resolvePublicKey(keyId);

        Claims claims;
        try {
            claims = Jwts.parser()
                    .verifyWith(publicKey)
                    .clock(() -> Date.from(clock.instant()))
                    .build()
                    .parseSignedClaims(idToken)
                    .getPayload();
        } catch (JwtException | IllegalArgumentException exception) {
            throw new GoogleAuthException(HttpStatus.UNAUTHORIZED, "Google sign-in token could not be verified.");
        }

        validateIssuerAndAudience(claims);

        String subject = claims.getSubject();
        String email = claims.get("email", String.class);
        Boolean emailVerified = claims.get("email_verified", Boolean.class);
        String fullName = claims.get("name", String.class);
        String pictureUrl = claims.get("picture", String.class);

        if (subject == null || subject.isBlank() || email == null || email.isBlank()) {
            throw new GoogleAuthException(HttpStatus.UNAUTHORIZED, "Google account did not return an email address.");
        }
        if (!Boolean.TRUE.equals(emailVerified)) {
            throw new GoogleAuthException(HttpStatus.FORBIDDEN, "Your Google account email must be verified before signing in.");
        }

        return new GoogleUserClaims(subject.trim(), email.trim().toLowerCase(), true, fullName, pictureUrl);
    }

    private String extractKeyId(String headerSegment) {
        try {
            byte[] decoded = Base64.getUrlDecoder().decode(headerSegment);
            JsonNode header = objectMapper.readTree(new String(decoded, StandardCharsets.UTF_8));
            String alg = header.path("alg").asString("");
            String kid = header.path("kid").asString("");
            if (!"RS256".equals(alg) || kid.isBlank()) {
                throw new GoogleAuthException(HttpStatus.UNAUTHORIZED, "Unsupported Google sign-in token header.");
            }
            return kid;
        } catch (GoogleAuthException exception) {
            throw exception;
        } catch (RuntimeException exception) {
            throw new GoogleAuthException(HttpStatus.UNAUTHORIZED, "Malformed Google sign-in token.");
        }
    }

    private void validateIssuerAndAudience(Claims claims) {
        String issuer = claims.getIssuer();
        if (issuer == null || !VALID_ISSUERS.contains(issuer)) {
            throw new GoogleAuthException(HttpStatus.UNAUTHORIZED, "Google sign-in token issuer is invalid.");
        }

        Object aud = claims.get("aud");
        boolean audienceMatches = switch (aud) {
            case String s -> clientId.equals(s);
            case Collection<?> list -> list.stream().map(Object::toString).anyMatch(clientId::equals);
            case null, default -> false;
        };
        if (!audienceMatches) {
            throw new GoogleAuthException(HttpStatus.UNAUTHORIZED, "Google sign-in token audience mismatch.");
        }
    }

    private RSAPublicKey resolvePublicKey(String kid) {
        Instant now = clock.instant();
        RSAPublicKey key = cachedKeys.get(kid);
        if (key != null && now.isBefore(cacheExpiresAt)) {
            return key;
        }

        cacheLock.lock();
        try {
            key = cachedKeys.get(kid);
            if (key != null && clock.instant().isBefore(cacheExpiresAt)) {
                return key;
            }
            Map<String, RSAPublicKey> refreshed = fetchAndParseKeys();
            this.cachedKeys = refreshed;
            this.cacheExpiresAt = clock.instant().plus(KEY_CACHE_TTL);

            key = refreshed.get(kid);
            if (key == null) {
                throw new GoogleAuthException(HttpStatus.UNAUTHORIZED, "Google signing key not found for this token.");
            }
            return key;
        } finally {
            cacheLock.unlock();
        }
    }

    private Map<String, RSAPublicKey> fetchAndParseKeys() {
        try {
            String json = jwksFetcher.fetchJwksJson();
            JsonNode root = objectMapper.readTree(json);
            JsonNode keys = root.path("keys");
            if (!keys.isArray()) {
                throw new GoogleAuthException(HttpStatus.BAD_GATEWAY, "Unable to read Google signing keys.");
            }

            KeyFactory keyFactory = KeyFactory.getInstance("RSA");
            Map<String, RSAPublicKey> parsed = new HashMap<>();
            for (JsonNode item : keys) {
                if (!"RSA".equals(item.path("kty").asString(""))) {
                    continue;
                }
                String kid = item.path("kid").asString("");
                String n = item.path("n").asString("");
                String e = item.path("e").asString("");
                if (kid.isBlank() || n.isBlank() || e.isBlank()) {
                    continue;
                }
                BigInteger modulus = new BigInteger(1, Base64.getUrlDecoder().decode(n));
                BigInteger exponent = new BigInteger(1, Base64.getUrlDecoder().decode(e));
                RSAPublicKey publicKey = (RSAPublicKey) keyFactory.generatePublic(new RSAPublicKeySpec(modulus, exponent));
                parsed.put(kid, publicKey);
            }
            return Map.copyOf(parsed);
        } catch (GoogleAuthException exception) {
            throw exception;
        } catch (Exception exception) {
            throw new GoogleAuthException(HttpStatus.SERVICE_UNAVAILABLE, "Could not reach Google authentication keys.");
        }
    }

    private static JwksFetcher defaultJwksFetcher() {
        HttpClient client = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(5))
                .build();
        return () -> {
            HttpRequest request = HttpRequest.newBuilder(GOOGLE_CERTS_URI)
                    .timeout(Duration.ofSeconds(5))
                    .GET()
                    .build();
            HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                throw new IllegalStateException("Google certs HTTP " + response.statusCode());
            }
            return response.body();
        };
    }
}
