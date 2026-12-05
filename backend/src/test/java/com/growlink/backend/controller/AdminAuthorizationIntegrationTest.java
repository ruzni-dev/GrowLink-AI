package com.growlink.backend.controller;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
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
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;

@SpringBootTest(properties={"app.jwt.secret=VGhpcy1pcy1hLXRlc3Qta2V5LXRoYXQtaXMtbG9uZy1lbm91Z2gtZm9yLUhTMjU2", "spring.jpa.hibernate.ddl-auto=create-drop"})
@AutoConfigureMockMvc
class AdminAuthorizationIntegrationTest {
    @Autowired private MockMvc mvc;
    @Autowired private ObjectMapper mapper;
    @Autowired private UserRepository users;

    @Test void adminApisRequireAdministratorRole() throws Exception {
        mvc.perform(get("/api/admin/dashboard/stats")).andExpect(status().isUnauthorized());
        String email="admin-check-"+UUID.randomUUID()+"@example.com";
        mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON).content("{\"fullName\":\"Role Check\",\"email\":\""+email+"\",\"password\":\"StrongPass1\",\"location\":\"Colombo\",\"role\":\"ADMIN\"}")).andExpect(status().isCreated());
        MvcResult login=mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON).content("{\"email\":\""+email+"\",\"password\":\"StrongPass1\"}")).andExpect(status().isOk()).andReturn();
        JsonNode body=mapper.readTree(login.getResponse().getContentAsString());
        String token=body.get("accessToken").asString();
        mvc.perform(get("/api/admin/dashboard/stats").header("Authorization","Bearer "+token)).andExpect(status().isForbidden());
        var provisioned=users.findByEmailIgnoreCase(email).orElseThrow();
        provisioned.setRole(UserRole.ADMIN);
        users.save(provisioned);
        String adminToken=mapper.readTree(mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON).content("{\"email\":\""+email+"\",\"password\":\"StrongPass1\"}")).andExpect(status().isOk()).andReturn().getResponse().getContentAsString()).get("accessToken").asString();
        mvc.perform(get("/api/admin/dashboard/stats").header("Authorization","Bearer "+adminToken)).andExpect(status().isOk());
    }
}
