package com.growlink.backend.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.growlink.backend.dto.LearningPathwayResponse;
import com.growlink.backend.entity.MentorshipOfferStatus;
import com.growlink.backend.entity.OpportunityStatus;
import com.growlink.backend.repository.MentorshipOfferRepository;
import com.growlink.backend.repository.OpportunityRepository;

@RestController
@RequestMapping("/api/learning")
public class LearningController {
    private final MentorshipOfferRepository offers;
    private final OpportunityRepository opportunities;

    public LearningController(MentorshipOfferRepository offers, OpportunityRepository opportunities) {
        this.offers = offers;
        this.opportunities = opportunities;
    }

    @GetMapping("/pathways")
    public List<LearningPathwayResponse> pathways() {
        long activeOffers = offers.countByStatus(MentorshipOfferStatus.ACTIVE);
        long openOpps = opportunities.countByStatus(OpportunityStatus.PUBLISHED);

        return List.of(
                new LearningPathwayResponse(
                        "java-backend",
                        "Java 21 & Spring Boot Backend Engineering",
                        "TECHNOLOGY_DIGITAL_SKILLS",
                        "Intermediate → Career Ready",
                        48,
                        "Master RESTful APIs, Spring Security, JPA/MySQL modeling, and JUnit integration testing for enterprise roles.",
                        List.of("Java", "Spring Boot", "SQL", "Git"),
                        List.of(
                                "Build clean layered entities, repositories, and DTOs",
                                "Implement JWT authentication & role-based authorization",
                                "Write MockMvc integration tests and deploy with Docker"),
                        Math.max(1, activeOffers / 2),
                        Math.max(1, openOpps / 2)),
                new LearningPathwayResponse(
                        "react-typescript",
                        "React, TypeScript & Accessible Product UI",
                        "TECHNOLOGY_DIGITAL_SKILLS",
                        "Beginner → Portfolio Ready",
                        36,
                        "Design and ship responsive, accessible single-page interfaces backed by real REST APIs.",
                        List.of("React", "TypeScript", "UI/UX Design"),
                        List.of(
                                "Component architecture & strict TypeScript interfaces",
                                "State management, routing, and form validation",
                                "Accessibility audits and production Vite bundling"),
                        Math.max(1, activeOffers / 3),
                        Math.max(1, openOpps / 3)),
                new LearningPathwayResponse(
                        "stem-analytics",
                        "Applied STEM & Data Analytics Pathway",
                        "EDUCATION_LEARNING",
                        "Foundation → Applied Research",
                        40,
                        "Strengthen quantitative reasoning, statistical modeling, and data-driven decision making for university and industry.",
                        List.of("Applied Mathematics", "Data Analysis"),
                        List.of(
                                "Linear algebra, probability, and quantitative metrics",
                                "Cleaning and interpreting community & agricultural datasets",
                                "Presenting clear evidence-based findings"),
                        Math.max(1, activeOffers / 3),
                        Math.max(1, openOpps / 3)),
                new LearningPathwayResponse(
                        "career-english",
                        "Career Readiness & Bilingual Communication",
                        "CAREER_PROFESSIONAL_DEVELOPMENT",
                        "All Levels",
                        24,
                        "Prepare standout CVs, technical interview narratives, and scholarship essays with guided mentor feedback.",
                        List.of("English Communication", "Career Coaching"),
                        List.of(
                                "Craft an impact-driven CV and portfolio profile",
                                "Practice structured behavioral & technical interviews",
                                "Polish scholarship and fellowship personal statements"),
                        Math.max(1, activeOffers / 4),
                        Math.max(1, openOpps / 3)),
                new LearningPathwayResponse(
                        "cyber-cloud",
                        "Application Security & Cloud Hardening",
                        "TECHNOLOGY_DIGITAL_SKILLS",
                        "Intermediate → Specialist",
                        32,
                        "Protect web applications with OWASP defense, secrets hygiene, reverse-proxy hardening, and container security.",
                        List.of("Cybersecurity", "Spring Boot"),
                        List.of(
                                "Eliminate OWASP Top 10 flaws & credential leaks",
                                "Configure CSP, rate limiting, and TLS headers",
                                "Harden containerized Spring Boot + MySQL deployments"),
                        Math.max(1, activeOffers / 4),
                        Math.max(1, openOpps / 4)),
                new LearningPathwayResponse(
                        "agritech-venture",
                        "Dry-Zone Agri-Tech & Social Entrepreneurship",
                        "ENTREPRENEURSHIP",
                        "Community Innovator",
                        30,
                        "Combine precision agriculture concepts with sustainable social enterprise models for Vavuniya and Northern Province.",
                        List.of("Agri-Tech & IoT", "Venture Strategy"),
                        List.of(
                                "Identify high-impact rural community challenges",
                                "Validate sustainable unit economics and cooperative models",
                                "Prepare a grant-ready community pitch deck"),
                        Math.max(1, activeOffers / 3),
                        Math.max(1, openOpps / 3)));
    }
}
