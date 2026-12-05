package com.growlink.backend.controller;

import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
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

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

@SpringBootTest(properties = {
        "app.jwt.secret=VGhpcy1pcy1hLXRlc3Qta2V5LXRoYXQtaXMtbG9uZy1lbm91Z2gtZm9yLUhTMjU2",
        "spring.jpa.hibernate.ddl-auto=create-drop"
})
@AutoConfigureMockMvc
class CommunityAndLearningIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;

    @Test
    void learningPathwaysArePubliclyAccessible() throws Exception {
        mockMvc.perform(get("/api/learning/pathways"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(4))))
                .andExpect(jsonPath("$[0].title").isNotEmpty());
    }

    @Test
    void communityServiceLifecycleAllowsVolunteeringAndCompletion() throws Exception {
        String organizerToken = registerAndLogin("Org Lead", "org-" + UUID.randomUUID() + "@example.com");
        String volunteerToken = registerAndLogin("Volunteer", "vol-" + UUID.randomUUID() + "@example.com");

        MvcResult created = mockMvc.perform(post("/api/community/services")
                        .header("Authorization", "Bearer " + organizerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"Vavuniya Library Coding Club\",\"description\":\"Teach weekend Java basics\",\"organizationName\":\"Vavuniya Hub\",\"category\":\"EDUCATION\",\"location\":\"Vavuniya\",\"volunteersNeeded\":10,\"estimatedHours\":4,\"requiredSkills\":[\"Java\"]}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("OPEN"))
                .andReturn();

        long serviceId = objectMapper.readTree(created.getResponse().getContentAsString()).get("id").asLong();

        mockMvc.perform(get("/api/community/services").param("location", "Vavuniya"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].title").value("Vavuniya Library Coding Club"));

        mockMvc.perform(post("/api/community/services/" + serviceId + "/volunteer")
                        .header("Authorization", "Bearer " + volunteerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"note\":\"Ready to help\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.volunteersJoined").value(1))
                .andExpect(jsonPath("$.joinedByCurrentUser").value(true));

        mockMvc.perform(patch("/api/community/services/" + serviceId + "/complete")
                        .header("Authorization", "Bearer " + organizerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("COMPLETED"));

        mockMvc.perform(get("/api/community/my-volunteering")
                        .header("Authorization", "Bearer " + volunteerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalHours").value(4));
    }

    private String registerAndLogin(String name, String email) throws Exception {
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"fullName\":\"" + name + "\",\"email\":\"" + email
                                + "\",\"password\":\"StrongPass1\",\"location\":\"Vavuniya\",\"role\":\"USER\"}"))
                .andExpect(status().isCreated());
        MvcResult login = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"" + email + "\",\"password\":\"StrongPass1\"}"))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode body = objectMapper.readTree(login.getResponse().getContentAsString());
        return body.get("accessToken").asString();
    }
}
