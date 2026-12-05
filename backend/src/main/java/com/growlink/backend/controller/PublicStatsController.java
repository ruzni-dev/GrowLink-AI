package com.growlink.backend.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.growlink.backend.dto.PublicPlatformStats;
import com.growlink.backend.entity.MentorshipOfferStatus;
import com.growlink.backend.entity.OpportunityStatus;
import com.growlink.backend.entity.ProfileVisibility;
import com.growlink.backend.entity.VerificationStatus;
import com.growlink.backend.repository.MentorshipOfferRepository;
import com.growlink.backend.repository.OpportunityRepository;
import com.growlink.backend.repository.SkillRepository;
import com.growlink.backend.repository.UserProfileRepository;
import com.growlink.backend.repository.VerificationRequestRepository;

@RestController
@RequestMapping("/api/public")
public class PublicStatsController {
    private final UserProfileRepository profiles;
    private final MentorshipOfferRepository mentorshipOffers;
    private final OpportunityRepository opportunities;
    private final VerificationRequestRepository verifications;
    private final SkillRepository skills;

    public PublicStatsController(
            UserProfileRepository profiles,
            MentorshipOfferRepository mentorshipOffers,
            OpportunityRepository opportunities,
            VerificationRequestRepository verifications,
            SkillRepository skills) {
        this.profiles = profiles;
        this.mentorshipOffers = mentorshipOffers;
        this.opportunities = opportunities;
        this.verifications = verifications;
        this.skills = skills;
    }

    @GetMapping("/stats")
    public PublicPlatformStats stats() {
        return new PublicPlatformStats(
                profiles.countByVisibility(ProfileVisibility.PUBLIC),
                mentorshipOffers.countByStatus(MentorshipOfferStatus.ACTIVE),
                opportunities.countByStatus(OpportunityStatus.PUBLISHED),
                verifications.countByStatus(VerificationStatus.APPROVED),
                skills.count(),
                "Vavuniya, Sri Lanka");
    }
}
