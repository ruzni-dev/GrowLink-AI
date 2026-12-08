package com.growlink.backend.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.math.BigInteger;
import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.interfaces.RSAPublicKey;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.Base64;
import java.util.Date;
import java.util.Map;

import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;

import com.growlink.backend.exception.GoogleAuthException;

import io.jsonwebtoken.Jwts;
import tools.jackson.databind.ObjectMapper;

class HttpGoogleTokenVerifierTest {

    private static final String CLIENT_ID = "123456-test.apps.googleusercontent.com";
    private static final String KEY_ID = "test-google-kid-1";
    private static final Instant FIXED_NOW = Instant.parse("2026-12-07T12:00:00Z");

    private static KeyPair keyPair;
    private static String jwksJson;

    private final ObjectMapper objectMapper = new ObjectMapper();
    private final Clock clock = Clock.fixed(FIXED_NOW, ZoneOffset.UTC);

    @BeforeAll
    static void initKeys() throws Exception {
        KeyPairGenerator generator = KeyPairGenerator.getInstance("RSA");
        generator.initialize(2048);
        keyPair = generator.generateKeyPair();

        RSAPublicKey pub = (RSAPublicKey) keyPair.getPublic();
        String n = toBase64Url(pub.getModulus());
        String e = toBase64Url(pub.getPublicExponent());
        jwksJson = """
                {"keys":[{"kty":"RSA","alg":"RS256","use":"sig","kid":"%s","n":"%s","e":"%s"}]}
                """.formatted(KEY_ID, n, e);
    }

    @Test
    void verifiesValidGoogleIdTokenUsingJwks() {
        var verifier = new HttpGoogleTokenVerifier(CLIENT_ID, objectMapper, () -> jwksJson, clock);
        String jwt = signToken("https://accounts.google.com", CLIENT_ID, true, FIXED_NOW.plusSeconds(300));

        var claims = verifier.verify(jwt);

        assertEquals("google-sub-42", claims.subject());
        assertEquals("amina@gmail.com", claims.email());
        assertTrue(claims.emailVerified());
        assertEquals("Amina Rahman", claims.fullName());
    }

    @Test
    void rejectsWrongAudience() {
        var verifier = new HttpGoogleTokenVerifier(CLIENT_ID, objectMapper, () -> jwksJson, clock);
        String jwt = signToken("https://accounts.google.com", "wrong-client.apps.googleusercontent.com", true, FIXED_NOW.plusSeconds(300));

        GoogleAuthException ex = assertThrows(GoogleAuthException.class, () -> verifier.verify(jwt));
        assertEquals(HttpStatus.UNAUTHORIZED, ex.getStatus());
    }

    @Test
    void rejectsUnverifiedEmail() {
        var verifier = new HttpGoogleTokenVerifier(CLIENT_ID, objectMapper, () -> jwksJson, clock);
        String jwt = signToken("https://accounts.google.com", CLIENT_ID, false, FIXED_NOW.plusSeconds(300));

        GoogleAuthException ex = assertThrows(GoogleAuthException.class, () -> verifier.verify(jwt));
        assertEquals(HttpStatus.FORBIDDEN, ex.getStatus());
    }

    @Test
    void rejectsUnconfiguredClientIdWithServiceUnavailable() {
        var verifier = new HttpGoogleTokenVerifier("", objectMapper, () -> jwksJson, clock);
        GoogleAuthException ex = assertThrows(GoogleAuthException.class, () -> verifier.verify("a.b.c"));
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, ex.getStatus());
    }

    private String signToken(String issuer, String audience, boolean emailVerified, Instant expiresAt) {
        return Jwts.builder()
                .header().keyId(KEY_ID).and()
                .subject("google-sub-42")
                .issuer(issuer)
                .claims(Map.of(
                        "aud", audience,
                        "email", "Amina@Gmail.com",
                        "email_verified", emailVerified,
                        "name", "Amina Rahman",
                        "picture", "https://lh3.googleusercontent.com/a/example"))
                .issuedAt(Date.from(FIXED_NOW.minusSeconds(60)))
                .expiration(Date.from(expiresAt))
                .signWith(keyPair.getPrivate(), Jwts.SIG.RS256)
                .compact();
    }

    private static String toBase64Url(BigInteger value) {
        byte[] bytes = value.toByteArray();
        if (bytes.length > 1 && bytes[0] == 0) {
            byte[] stripped = new byte[bytes.length - 1];
            System.arraycopy(bytes, 1, stripped, 0, stripped.length);
            bytes = stripped;
        }
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }
}
