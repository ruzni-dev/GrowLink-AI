package com.growlink.backend.controller;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.UUID;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import com.growlink.backend.entity.UserRole;
import com.growlink.backend.repository.UserRepository;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

@SpringBootTest(properties = {
        "app.jwt.secret=VGhpcy1pcy1hLXRlc3Qta2V5LXRoYXQtaXMtbG9uZy1lbm91Z2gtZm9yLUhTMjU2",
        "spring.jpa.hibernate.ddl-auto=create-drop"
})
@AutoConfigureMockMvc
class VerificationAndModerationIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private UserRepository userRepository;

    @Test
    void verificationClaimAppearsOnPublicTalentOnlyAfterAdminApproval() throws Exception {
        String memberEmail = "member-" + UUID.randomUUID() + "@example.com";
        String adminEmail = "admin-" + UUID.randomUUID() + "@example.com";
        String memberToken = registerAndLogin("Nila K", memberEmail, "Vavuniya", false);
        String adminToken = registerAndLogin("Admin User", adminEmail, "Vavuniya", true);

        mockMvc.perform(put("/api/profiles/me")
                        .header("Authorization", "Bearer " + memberToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"bio\":\"STEM educator\",\"location\":\"Vavuniya\",\"visibility\":\"PUBLIC\"}"))
                .andExpect(status().isOk());

        MvcResult createdVerification = mockMvc.perform(post("/api/verifications")
                        .header("Authorization", "Bearer " + memberToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"verificationType\":\"EDUCATION\",\"claimTitle\":\"B.Sc. Applied Sciences\",\"description\":\"University of Vavuniya degree\",\"evidenceReference\":\"PRIV-DOC-99\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andReturn();

        Long verificationId = objectMapper.readTree(createdVerification.getResponse().getContentAsString()).get("id").asLong();
        Long memberId = userRepository.findByEmailIgnoreCase(memberEmail).orElseThrow().getId();

        mockMvc.perform(get("/api/talents/" + memberId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.verifiedClaims", hasSize(0)));

        mockMvc.perform(patch("/api/admin/verifications/" + verificationId + "/review")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"APPROVED\",\"reviewNotes\":\"Verified degree record\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("APPROVED"));

        mockMvc.perform(get("/api/talents/" + memberId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.verifiedClaims", hasSize(1)))
                .andExpect(jsonPath("$.verifiedClaims[0]").value("EDUCATION: B.Sc. Applied Sciences"));

        mockMvc.perform(get("/api/public/stats"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.verifiedClaims").isNumber());
    }

    @Test
    void contentReportCanBeSubmittedAndModeratedByAdmin() throws Exception {
        String reporterEmail = "reporter-" + UUID.randomUUID() + "@example.com";
        String adminEmail = "mod-" + UUID.randomUUID() + "@example.com";
        String reporterToken = registerAndLogin("Reporter", reporterEmail, "Vavuniya", false);
        String adminToken = registerAndLogin("Moderator", adminEmail, "Vavuniya", true);

        MvcResult createdReport = mockMvc.perform(post("/api/reports")
                        .header("Authorization", "Bearer " + reporterToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"targetType\":\"OPPORTUNITY\",\"targetId\":1,\"reason\":\"Outdated deadline\",\"description\":\"Deadline passed\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("OPEN"))
                .andReturn();

        Long reportId = objectMapper.readTree(createdReport.getResponse().getContentAsString()).get("id").asLong();

        mockMvc.perform(get("/api/admin/reports")
                        .header("Authorization", "Bearer " + adminToken)
                        .param("status", "OPEN"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].reason").value("Outdated deadline"));

        mockMvc.perform(patch("/api/admin/reports/" + reportId + "/resolve")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"RESOLVED\",\"resolutionNotes\":\"Updated listing status\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("RESOLVED"));
    }

    private String registerAndLogin(String name, String email, String location, boolean makeAdmin) throws Exception {
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"fullName\":\"" + name + "\",\"email\":\"" + email
                                + "\",\"password\":\"StrongPass1\",\"location\":\"" + location + "\",\"role\":\"USER\"}"))
                .andExpect(status().isCreated());
        if (makeAdmin) {
            var user = userRepository.findByEmailIgnoreCase(email).orElseThrow();
            user.setRole(UserRole.ADMIN);
            userRepository.save(user);
        }
        MvcResult login = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"" + email + "\",\"password\":\"StrongPass1\"}"))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode body = objectMapper.readTree(login.getResponse().getContentAsString());
        return body.get("accessToken").asString();
    }
}
