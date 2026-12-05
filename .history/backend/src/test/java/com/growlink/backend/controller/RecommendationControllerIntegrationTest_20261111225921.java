package com.growlink.backend.controller;

import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.LocalDate;
import java.util.UUID;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import com.growlink.backend.entity.User;
import com.growlink.backend.repository.UserRepository;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

@SpringBootTest(properties = {
        "app.jwt.secret=VGhpcy1pcy1hLXRlc3Qta2V5LXRoYXQtaXMtbG9uZy1lbm91Z2gtZm9yLUhTMjU2",
        "spring.jpa.hibernate.ddl-auto=create-drop"
})
@AutoConfigureMockMvc
class RecommendationControllerIntegrationTest {
    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private UserRepository userRepository;

    @Test
    void recommendsRealOpportunitiesMentorsTalentsAndLearningAreasWithReasons() throws Exception {
        Account learner = createAccount("Learner", true, "Java", "BEGINNER", 1);
        addEducation(learner, "BSc", "Computer Science");
        Account publisher = createAccount("Publisher", false, "Event planning", "ADVANCED", 5);
        Account mentor = createAccount("Mentor", true, "Java", "EXPERT", 9);
        Account talent = createAccount("Talent", true, "Java", "ADVANCED", 7);

        mockMvc.perform(put("/api/profiles/me").header("Authorization", bearer(learner.token()))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"bio\":\"Learning backend engineering and community technology.\",\"location\":\"Colombo\",\"visibility\":\"PUBLIC\"}"))
                .andExpect(status().isOk());
        mockMvc.perform(put("/api/profiles/me/interests").header("Authorization", bearer(learner.token()))
                        .contentType(MediaType.APPLICATION_JSON).content("{\"interestIds\":[1]}"))
                .andExpect(status().isOk());
        savePreferences(learner, "JAVA");

        String title = "Recommendation Java role " + UUID.randomUUID();
        long opportunityId = createOpportunity(publisher, title);
        long mentorId = userRepository.findByEmailIgnoreCase(mentor.email()).orElseThrow().getId();
        long talentId = userRepository.findByEmailIgnoreCase(talent.email()).orElseThrow().getId();
        createMentorshipOffer(mentor);

        mockMvc.perform(get("/api/recommendations/opportunities").header("Authorization", bearer(learner.token())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.opportunity.id == " + opportunityId + ")].matchPercentage").exists())
                .andExpect(jsonPath("$[?(@.opportunity.id == " + opportunityId + ")].reasons", hasSize(1)).doesNotExist());
        mockMvc.perform(get("/api/recommendations/mentors").header("Authorization", bearer(learner.token())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.mentorName == 'Mentor')].reasons[0]").isNotEmpty());
        mockMvc.perform(get("/api/recommendations/talents").header("Authorization", bearer(learner.token())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.talent.id == " + talentId + ")].matchPercentage").exists())
                .andExpect(jsonPath("$[?(@.talent.id == " + learner.id() + ")]").doesNotExist());
        mockMvc.perform(get("/api/recommendations/learning").header("Authorization", bearer(learner.token())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].skillArea", hasItem("Spring Boot")));
        mockMvc.perform(get("/api/recommendations/dashboard").header("Authorization", bearer(learner.token())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.personalizedFor").value("Learner"));

        mockMvc.perform(get("/api/recommendations/match/opportunity/" + opportunityId).header("Authorization", bearer(learner.token())))
                .andExpect(status().isOk()).andExpect(jsonPath("$.matchPercentage").isNumber()).andExpect(jsonPath("$.reasons", hasSize(1)).exists());
        mockMvc.perform(get("/api/recommendations/match/mentor/" + mentorId).header("Authorization", bearer(learner.token())))
                .andExpect(status().isOk()).andExpect(jsonPath("$.targetType").value("MENTOR"));
        mockMvc.perform(get("/api/recommendations/match/talent/" + talentId).header("Authorization", bearer(learner.token())))
                .andExpect(status().isOk()).andExpect(jsonPath("$.targetType").value("TALENT"));
    }

    @Test
    void recommendationsRequireAuthenticationAndExcludePrivateOrInactivePeopleAndExpiredOpportunities() throws Exception {
        Account learner = createAccount("Learner", true, "Java", "INTERMEDIATE", 3);
        Account privateTalent = createAccount("Private Talent", false, "Java", "EXPERT", 10);
        Account inactiveTalent = createAccount("Inactive Talent", true, "Java", "EXPERT", 10);
        User inactive = userRepository.findByEmailIgnoreCase(inactiveTalent.email()).orElseThrow();
        inactive.setStatus(com.growlink.backend.entity.UserStatus.SUSPENDED);
        userRepository.save(inactive);
        Account publisher = createAccount("Publisher", false, "Operations", "ADVANCED", 4);
        createOpportunity(publisher, "Expired recommendation " + UUID.randomUUID(), true);

        mockMvc.perform(get("/api/recommendations/dashboard"))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/recommendations/preferences"))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/recommendations/talents").header("Authorization", bearer(learner.token())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.talent.fullName == 'Private Talent')]").doesNotExist())
                .andExpect(jsonPath("$[?(@.talent.fullName == 'Inactive Talent')]").doesNotExist());
        mockMvc.perform(get("/api/recommendations/opportunities").header("Authorization", bearer(learner.token())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.opportunity.title =~ /Expired recommendation.*/)]").doesNotExist());
    }

    @Test
    void preferencesArePrivateAndPersistOnlyForTheAuthenticatedUser() throws Exception {
        Account first = createAccount("First", true, "Java", "INTERMEDIATE", 2);
        Account second = createAccount("Second", true, "Design", "ADVANCED", 5);

        mockMvc.perform(put("/api/recommendations/preferences").header("Authorization", bearer(first.token()))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"preferredCategories\":[\"JOB\"],\"preferredLocations\":[\"Colombo\"],\"interestedSkills\":[\"Java\"],\"learningInterests\":[\"Technology\"],\"learningGoals\":[\"Build Java applications\"],\"remotePreference\":\"REMOTE_ONLY\"}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.remotePreference").value("REMOTE_ONLY"));
        mockMvc.perform(get("/api/recommendations/preferences").header("Authorization", bearer(first.token())))
                .andExpect(status().isOk()).andExpect(jsonPath("$.interestedSkills[0]").value("Java"));
        mockMvc.perform(get("/api/recommendations/preferences").header("Authorization", bearer(second.token())))
                .andExpect(status().isOk()).andExpect(jsonPath("$.interestedSkills", hasSize(0)))
                .andExpect(jsonPath("$.preferredLocations", hasSize(0)));
    }

    private void savePreferences(Account account, String skill) throws Exception {
        mockMvc.perform(put("/api/recommendations/preferences").header("Authorization", bearer(account.token()))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"preferredCategories\":[\"JOB\"],\"preferredLocations\":[\"Colombo\"],\"interestedSkills\":[\"" + skill + "\"],\"learningInterests\":[\"Technology\"],\"learningGoals\":[\"Become Java backend developer\"],\"remotePreference\":\"REMOTE_ONLY\"}"))
                .andExpect(status().isOk());
    }

    private long createOpportunity(Account creator, String title) throws Exception { return createOpportunity(creator, title, false); }

    private long createOpportunity(Account creator, String title, boolean expired) throws Exception {
        LocalDate deadline = expired ? LocalDate.now().minusDays(1) : LocalDate.now().plusDays(20);
        String status = expired ? "DRAFT" : "PUBLISHED";
        String payload = "{\"title\":\"" + title + "\",\"description\":\"Junior Java software engineering role building community learning tools.\",\"organizationName\":\"GrowLink Community\",\"category\":\"JOB\",\"opportunityType\":\"Junior developer\",\"location\":\"Colombo\",\"remote\":true,\"eligibility\":\"Computer Science or equivalent experience\",\"requiredSkills\":[\"Java\",\"Spring Boot\"],\"qualification\":\"BSc Computer Science\",\"applicationUrl\":\"https://example.org/apply\",\"startDate\":\"" + LocalDate.now().plusDays(1) + "\",\"deadline\":\"" + deadline + "\",\"status\":\"" + status + "\"}";
        MvcResult result = mockMvc.perform(post("/api/opportunities").header("Authorization", bearer(creator.token()))
                        .contentType(MediaType.APPLICATION_JSON).content(payload))
                .andExpect(status().isCreated()).andReturn();
        return objectMapper.readTree(result.getResponse().getContentAsString()).get("id").asLong();
    }

    private void createMentorshipOffer(Account mentor) throws Exception {
        User user = userRepository.findByEmailIgnoreCase(mentor.email()).orElseThrow();
        MvcResult skills = mockMvc.perform(get("/api/profiles/me/skills").header("Authorization", bearer(mentor.token())))
                .andExpect(status().isOk()).andReturn();
        long skillId = objectMapper.readTree(skills.getResponse().getContentAsString()).get(0).get("skillId").asLong();
        mockMvc.perform(post("/api/mentorship/offers").header("Authorization", bearer(mentor.token()))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"Java engineering mentor\",\"description\":\"Mentorship for learners building practical Java applications and portfolios.\",\"category\":\"MENTORSHIP_GUIDANCE\",\"skillIds\":[" + skillId + "],\"experience\":\"Professional Java engineer with nine years experience\",\"availability\":\"Monthly sessions\",\"preferredMode\":\"BOTH\",\"location\":\"Colombo\"}"))
                .andExpect(status().isCreated());
    }

    private void addEducation(Account account, String qualification, String field) throws Exception {
        mockMvc.perform(post("/api/profiles/me/education").header("Authorization", bearer(account.token()))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"institutionName\":\"University\",\"qualification\":\"" + qualification + "\",\"fieldOfStudy\":\"" + field + "\",\"startYear\":2018,\"endYear\":2022,\"currentlyStudying\":false}"))
                .andExpect(status().isCreated());
    }

    private Account createAccount(String name, boolean isPublic, String skill, String proficiency, int years) throws Exception {
        String email = "recommendation-" + UUID.randomUUID() + "@example.com";
        mockMvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"fullName\":\"" + name + "\",\"email\":\"" + email
                                + "\",\"password\":\"StrongPass1\",\"location\":\"Colombo\",\"role\":\"USER\"}"))
                .andExpect(status().isCreated());
        MvcResult login = mockMvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"" + email + "\",\"password\":\"StrongPass1\"}"))
                .andExpect(status().isOk()).andReturn();
        String token = objectMapper.readTree(login.getResponse().getContentAsString()).get("accessToken").asText();
        mockMvc.perform(put("/api/profiles/me").header("Authorization", bearer(token)).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"bio\":\"Profile for recommendations in technology and learning.\",\"location\":\"Colombo\",\"visibility\":\"" + (isPublic ? "PUBLIC" : "PRIVATE") + "\"}"))
                .andExpect(status().isOk());
        mockMvc.perform(post("/api/profiles/me/skills").header("Authorization", bearer(token)).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"" + skill + "\",\"category\":\"TECHNOLOGY_DIGITAL_SKILLS\",\"proficiencyLevel\":\"" + proficiency + "\",\"yearsOfExperience\":" + years + "}"))
                .andExpect(status().isCreated());
        return new Account(email, token, name, userRepository.findByEmailIgnoreCase(email).orElseThrow().getId());
    }

    private String bearer(String token) { return "Bearer " + token; }
    private record Account(String email, String token, String name, Long id) {}
}