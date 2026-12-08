package com.growlink.backend.controller;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.UUID;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import com.growlink.backend.entity.User;
import com.growlink.backend.entity.UserStatus;
import com.growlink.backend.exception.GoogleAuthException;
import com.growlink.backend.repository.UserRepository;
import com.growlink.backend.service.GoogleTokenVerifier;
import com.growlink.backend.service.HttpGoogleTokenVerifier;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

@SpringBootTest(properties = {
        "app.jwt.secret=VGhpcy1pcy1hLXRlc3Qta2V5LXRoYXQtaXMtbG9uZy1lbm91Z2gtZm9yLUhTMjU2",
        "spring.jpa.hibernate.ddl-auto=create-drop",
        "app.google.client-id=test-client-id.apps.googleusercontent.com"
})
@AutoConfigureMockMvc
class GoogleAuthIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @MockitoBean
    private HttpGoogleTokenVerifier googleTokenVerifier;

    @Test
    void googleConfigEndpointExposesConfiguredClientId() throws Exception {
        when(googleTokenVerifier.isConfigured()).thenReturn(true);
        when(googleTokenVerifier.getClientId()).thenReturn("test-client-id.apps.googleusercontent.com");

        mockMvc.perform(get("/api/auth/google/config"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.enabled").value(true))
                .andExpect(jsonPath("$.clientId").value("test-client-id.apps.googleusercontent.com"));
    }

    @Test
    void googleLoginProvisionsNewUserAndIssuesJwtUsableOnMe() throws Exception {
        String email = "google-" + UUID.randomUUID() + "@gmail.com";
        when(googleTokenVerifier.verify("valid-google-jwt")).thenReturn(
                new GoogleTokenVerifier.GoogleUserClaims(
                        "sub-12345",
                        email,
                        true,
                        "Niroshan Selvam",
                        "https://lh3.googleusercontent.com/a/avatar"));

        MvcResult result = mockMvc.perform(post("/api/auth/google")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"credential\":\"valid-google-jwt\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accessToken").isString())
                .andExpect(jsonPath("$.user.email").value(email))
                .andExpect(jsonPath("$.user.fullName").value("Niroshan Selvam"))
                .andExpect(jsonPath("$.user.status").value("ACTIVE"))
                .andReturn();

        JsonNode json = objectMapper.readTree(result.getResponse().getContentAsString());
        String accessToken = json.get("accessToken").asString();

        mockMvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + accessToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(email));
    }

    @Test
    void googleLoginRejectsSuspendedUserAndInvalidToken() throws Exception {
        String email = "suspended-" + UUID.randomUUID() + "@gmail.com";
        User user = new User();
        user.setFullName("Suspended Person");
        user.setEmail(email);
        user.setPassword("hashed-placeholder");
        user.setLocation("Vavuniya");
        user.setStatus(UserStatus.SUSPENDED);
        userRepository.save(user);

        when(googleTokenVerifier.verify("suspended-jwt")).thenReturn(
                new GoogleTokenVerifier.GoogleUserClaims("sub-999", email, true, "Suspended Person", null));

        mockMvc.perform(post("/api/auth/google")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"credential\":\"suspended-jwt\"}"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("This account has been suspended."));

        when(googleTokenVerifier.verify("bad-jwt"))
                .thenThrow(new GoogleAuthException(HttpStatus.UNAUTHORIZED, "Invalid Google sign-in token."));

        mockMvc.perform(post("/api/auth/google")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"credential\":\"bad-jwt\"}"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Invalid Google sign-in token."));
    }
}
