package com.growlink.backend.service;

import java.time.Instant;
import java.time.LocalDate;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.core.annotation.Order;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;

import com.growlink.backend.entity.*;
import com.growlink.backend.repository.*;

@Configuration
@Profile("dev")
public class DevCommunitySeeder {

    @Bean
    @Order(2)
    CommandLineRunner seedVavuniyaCommunity(
            UserRepository users,
            UserProfileRepository profiles,
            SkillRepository skills,
            UserSkillRepository userSkills,
            EducationRepository educationRepo,
            WorkExperienceRepository experienceRepo,
            InterestRepository interests,
            UserInterestRepository userInterests,
            MentorshipOfferRepository offers,
            MentorshipRequestRepository requests,
            OpportunityRepository opportunities,
            SavedOpportunityRepository savedRepo,
            OpportunityApplicationRepository applicationRepo,
            RecommendationPreferenceRepository preferenceRepo,
            VerificationRequestRepository verifications,
            ContentReportRepository reports,
            AdminAuditLogRepository auditRepo,
            CommunityServiceRequestRepository communityRepo,
            CommunityVolunteerRepository volunteerRepo,
            PasswordEncoder passwordEncoder) {
        return new CommandLineRunner() {
            @Override
            @Transactional
            public void run(String... args) {
                String demoPass = passwordEncoder.encode("GrowLink@2026");

                // 1. Users & Profiles across Vavuniya and Sri Lanka
                User admin = ensureUser(users, "GrowLink Community Admin", "admin@growlink.lk", demoPass, "Vavuniya", UserRole.ADMIN, UserStatus.ACTIVE);
                ensureProfile(profiles, admin, "Vavuniya", "Sri Lanka", ProfileVisibility.PRIVATE,
                        "Platform governance & community trust lead for Northern Province digital empowerment.");

                User kavitha = ensureUser(users, "Dr. Kavitha Sivanathan", "kavitha.s@growlink.lk", demoPass, "Vavuniya", UserRole.MENTOR, UserStatus.ACTIVE);
                ensureProfile(profiles, kavitha, "Vavuniya", "Sri Lanka", ProfileVisibility.PUBLIC,
                        "Senior Mathematics & STEM lecturer mentoring A/L students and first-generation university scholars across Vavuniya.");
                ensureEducation(educationRepo, kavitha, "University of Jaffna", "Ph.D. in Applied Mathematics", "Mathematics & STEM Education", 2014, 2019, false, "Research focused on computational modeling and STEM pedagogy.");
                ensureExperience(experienceRepo, kavitha, "Senior Lecturer in Mathematics", "University of Vavuniya", "Full-time", LocalDate.of(2019, 8, 1), null, true, "Leads undergraduate quantitative reasoning and community STEM outreach.");

                User tharindu = ensureUser(users, "Tharindu Jayasinghe", "tharindu.j@growlink.lk", demoPass, "Colombo", UserRole.MENTOR, UserStatus.ACTIVE);
                ensureProfile(profiles, tharindu, "Colombo", "Sri Lanka", ProfileVisibility.PUBLIC,
                        "Principal Java & Spring Boot Architect guiding emerging Sri Lankan engineers into production backend systems.");
                ensureEducation(educationRepo, tharindu, "University of Moratuwa", "B.Sc. Engineering (Hons)", "Computer Science & Engineering", 2012, 2016, false, "Distributed systems and software architecture.");
                ensureExperience(experienceRepo, tharindu, "Principal Software Architect", "LankaCloud Systems", "Full-time", LocalDate.of(2021, 3, 1), null, true, "Designing resilient fintech & cloud-native Java microservices.");

                User amina = ensureUser(users, "Amina Rahman", "amina.r@growlink.lk", demoPass, "Vavuniya", UserRole.USER, UserStatus.ACTIVE);
                ensureProfile(profiles, amina, "Vavuniya", "Sri Lanka", ProfileVisibility.PUBLIC,
                        "Bilingual English & Career Communication Coach helping graduates prepare for interviews, IELTS, and remote tech roles.");
                ensureEducation(educationRepo, amina, "University of Peradeniya", "B.A. (Hons) in English", "English & Communication", 2016, 2020, false, "Curriculum design and academic writing.");
                ensureExperience(experienceRepo, amina, "Lead Communication Trainer", "Northern Skills Academy", "Full-time", LocalDate.of(2020, 11, 1), null, true, "Trained 400+ youths across Vavuniya and Mannar in career readiness.");

                User nimalan = ensureUser(users, "Nimalan Karthigesu", "nimalan.k@growlink.lk", demoPass, "Vavuniya", UserRole.MENTOR, UserStatus.ACTIVE);
                ensureProfile(profiles, nimalan, "Vavuniya", "Sri Lanka", ProfileVisibility.PUBLIC,
                        "National Youth Athletics & Cricket Development Coach building disciplined sporting talent in the Northern Province.");
                ensureEducation(educationRepo, nimalan, "National Institute of Sports Science", "Diploma in Sports Coaching", "Athletics & Cricket", 2015, 2017, false, "Youth athletic conditioning and injury prevention.");
                ensureExperience(experienceRepo, nimalan, "Regional Youth Coach", "Vavuniya District Sports Council", "Full-time", LocalDate.of(2018, 1, 1), null, true, "Coaching school and district athletes for national qualifiers.");

                User learner = ensureUser(users, "Suren Vijayakumar", "learner@growlink.lk", demoPass, "Vavuniya", UserRole.USER, UserStatus.ACTIVE);
                ensureProfile(profiles, learner, "Vavuniya", "Sri Lanka", ProfileVisibility.PUBLIC,
                        "Final-year ICT undergraduate in Vavuniya passionate about Java backend engineering, AI matching systems, and community volunteering.");
                ensureEducation(educationRepo, learner, "University of Vavuniya", "B.Sc. in Information & Communication Technology", "Software Engineering", 2023, 2027, true, "Building community-focused full-stack web platforms.");

                User org = ensureUser(users, "Vavuniya Tech & Civic Hub", "hub@growlink.lk", demoPass, "Vavuniya", UserRole.ORGANIZATION, UserStatus.ACTIVE);
                ensureProfile(profiles, org, "Vavuniya", "Sri Lanka", ProfileVisibility.PUBLIC,
                        "Non-profit innovation hub connecting Northern Sri Lanka youth with internships, digital literacy programs, and civic fellowships.");

                User dilani = ensureUser(users, "Dilani Perera", "dilani.p@growlink.lk", demoPass, "Kandy", UserRole.MENTOR, UserStatus.ACTIVE);
                ensureProfile(profiles, dilani, "Kandy", "Sri Lanka", ProfileVisibility.PUBLIC,
                        "Lead Product Designer & Frontend Engineer mentoring students in React, TypeScript, accessibility, and design systems.");
                ensureEducation(educationRepo, dilani, "SLIIT", "B.Sc. (Hons) in Information Technology", "Interactive Media & UI/UX", 2015, 2019, false, "Human-computer interaction and visual communication.");
                ensureExperience(experienceRepo, dilani, "Senior Product Designer", "Serendib Digital Studio", "Full-time", LocalDate.of(2020, 6, 1), null, true, "Leading design systems and React frontends for civic and edtech products.");

                User praveen = ensureUser(users, "Dr. Praveen Fernando", "praveen.f@growlink.lk", demoPass, "Vavuniya", UserRole.MENTOR, UserStatus.ACTIVE);
                ensureProfile(profiles, praveen, "Vavuniya", "Sri Lanka", ProfileVisibility.PUBLIC,
                        "Agri-Tech Researcher & Sustainable Farming Advisor helping rural cooperatives adopt smart irrigation and soil analytics.");
                ensureEducation(educationRepo, praveen, "University of Peradeniya", "Ph.D. in Agricultural Engineering", "Precision Agriculture", 2013, 2018, false, "Dry-zone water conservation and IoT sensors.");
                ensureExperience(experienceRepo, praveen, "Dry-Zone Agri-Tech Lead", "Northern Agronomy Collective", "Full-time", LocalDate.of(2018, 9, 1), null, true, "Supporting 180+ farming families across Vavuniya and Mullaitivu.");

                User yathursan = ensureUser(users, "Yathursan Raveendran", "yathursan.r@growlink.lk", demoPass, "Jaffna", UserRole.MENTOR, UserStatus.ACTIVE);
                ensureProfile(profiles, yathursan, "Jaffna", "Sri Lanka", ProfileVisibility.PUBLIC,
                        "Cybersecurity Specialist & Linux Systems Architect helping undergraduates build secure cloud deployments.");
                ensureEducation(educationRepo, yathursan, "University of Colombo School of Computing", "B.Sc. in Computer Science", "Information Security", 2016, 2020, false, "Network defense and cryptographic protocols.");
                ensureExperience(experienceRepo, yathursan, "Security Operations Engineer", "CeylonSec Labs", "Full-time", LocalDate.of(2021, 1, 1), null, true, "Conducting security audits and DevSecOps workshops across Sri Lanka.");

                User meera = ensureUser(users, "Meera Sivakumar", "meera.s@growlink.lk", demoPass, "Vavuniya", UserRole.USER, UserStatus.ACTIVE);
                ensureProfile(profiles, meera, "Vavuniya", "Sri Lanka", ProfileVisibility.PUBLIC,
                        "Classical Bharatanatyam Artist & Cultural Educator preserving Northern heritage and leading youth arts workshops.");
                ensureEducation(educationRepo, meera, "University of the Visual and Performing Arts", "B.F.A. in Dance & Cultural Studies", "Bharatanatyam & Heritage", 2017, 2021, false, "Stage choreography and arts education.");
                ensureExperience(experienceRepo, meera, "Founder & Arts Educator", "Vavuniya Kalai Academy", "Full-time", LocalDate.of(2021, 5, 1), null, true, "Teaching 120+ young performers across Vavuniya district.");

                User fathima = ensureUser(users, "Fathima Nuzha", "fathima.n@growlink.lk", demoPass, "Mannar", UserRole.USER, UserStatus.ACTIVE);
                ensureProfile(profiles, fathima, "Mannar", "Sri Lanka", ProfileVisibility.PUBLIC,
                        "Social Entrepreneurship Mentor & Micro-Venture Advisor guiding women-led and youth cooperatives across the North.");
                ensureEducation(educationRepo, fathima, "University of Jaffna", "B.B.A. (Hons)", "Entrepreneurship & Small Business", 2016, 2020, false, "Microfinance and social enterprise strategy.");
                ensureExperience(experienceRepo, fathima, "Venture Incubation Coordinator", "Northern Enterprise Network", "Full-time", LocalDate.of(2020, 10, 1), null, true, "Incubated 45+ early-stage community businesses.");

                // 2. Skills & User Skills
                Skill math = ensureSkill(skills, "Applied Mathematics", "EDUCATION_LEARNING");
                Skill dataScience = ensureSkill(skills, "Data Analysis", "TECHNOLOGY_DIGITAL_SKILLS");
                Skill java = ensureSkill(skills, "Java", "TECHNOLOGY_DIGITAL_SKILLS");
                Skill spring = ensureSkill(skills, "Spring Boot", "TECHNOLOGY_DIGITAL_SKILLS");
                Skill react = ensureSkill(skills, "React", "TECHNOLOGY_DIGITAL_SKILLS");
                Skill typescript = ensureSkill(skills, "TypeScript", "TECHNOLOGY_DIGITAL_SKILLS");
                Skill uiux = ensureSkill(skills, "UI/UX Design", "TECHNOLOGY_DIGITAL_SKILLS");
                Skill cyber = ensureSkill(skills, "Cybersecurity", "TECHNOLOGY_DIGITAL_SKILLS");
                Skill english = ensureSkill(skills, "English Communication", "EDUCATION_LEARNING");
                Skill career = ensureSkill(skills, "Career Coaching", "CAREER_PROFESSIONAL_DEVELOPMENT");
                Skill coaching = ensureSkill(skills, "Athletic Coaching", "SPORTS_COACHING");
                Skill agritech = ensureSkill(skills, "Agri-Tech & IoT", "ENTREPRENEURSHIP");
                Skill leadership = ensureSkill(skills, "Venture Strategy", "ENTREPRENEURSHIP");
                Skill arts = ensureSkill(skills, "Performing Arts", "ARTS_CULTURE");

                ensureUserSkill(userSkills, kavitha, math, ProficiencyLevel.EXPERT, 9, "A/L & university calculus, linear algebra, and quantitative methods.");
                ensureUserSkill(userSkills, kavitha, dataScience, ProficiencyLevel.ADVANCED, 6, "Statistical modeling and Python data workflows.");
                ensureUserSkill(userSkills, tharindu, java, ProficiencyLevel.EXPERT, 9, "Enterprise Java 21, concurrency, and JVM tuning.");
                ensureUserSkill(userSkills, tharindu, spring, ProficiencyLevel.EXPERT, 8, "REST APIs, Spring Security, JPA, and microservices.");
                ensureUserSkill(userSkills, tharindu, react, ProficiencyLevel.ADVANCED, 5, "TypeScript full-stack integration.");
                ensureUserSkill(userSkills, amina, english, ProficiencyLevel.EXPERT, 6, "Academic writing, spoken fluency, and interview coaching.");
                ensureUserSkill(userSkills, amina, career, ProficiencyLevel.ADVANCED, 5, "CV review, LinkedIn positioning, and portfolio storytelling.");
                ensureUserSkill(userSkills, nimalan, coaching, ProficiencyLevel.EXPERT, 8, "Sprint mechanics, cricket biomechanics, and leadership.");
                ensureUserSkill(userSkills, learner, java, ProficiencyLevel.INTERMEDIATE, 2, "Spring Boot APIs and object-oriented design.");
                ensureUserSkill(userSkills, learner, react, ProficiencyLevel.INTERMEDIATE, 2, "TypeScript and modern React UIs.");
                ensureUserSkill(userSkills, dilani, uiux, ProficiencyLevel.EXPERT, 7, "Design systems, Figma, and accessible interfaces.");
                ensureUserSkill(userSkills, dilani, typescript, ProficiencyLevel.ADVANCED, 5, "Production React + TypeScript architecture.");
                ensureUserSkill(userSkills, praveen, agritech, ProficiencyLevel.EXPERT, 9, "Precision irrigation, crop telemetry, and cooperative advisories.");
                ensureUserSkill(userSkills, praveen, dataScience, ProficiencyLevel.ADVANCED, 5, "Soil and weather dataset analytics.");
                ensureUserSkill(userSkills, yathursan, cyber, ProficiencyLevel.EXPERT, 6, "AppSec, OWASP hardening, and cloud IAM.");
                ensureUserSkill(userSkills, yathursan, spring, ProficiencyLevel.ADVANCED, 4, "Securing Spring Boot REST APIs and JWT pipelines.");
                ensureUserSkill(userSkills, meera, arts, ProficiencyLevel.EXPERT, 7, "Bharatanatyam choreography and youth cultural training.");
                ensureUserSkill(userSkills, fathima, leadership, ProficiencyLevel.EXPERT, 6, "Business model canvas, pitch coaching, and grant readiness.");
                ensureUserSkill(userSkills, fathima, career, ProficiencyLevel.INTERMEDIATE, 4, "Founder mentoring and community leadership.");

                // 3. Interests
                ensureUserInterests(interests, userInterests, kavitha, List.of("Education", "Technology", "Community Development"));
                ensureUserInterests(interests, userInterests, tharindu, List.of("Technology", "Career Development"));
                ensureUserInterests(interests, userInterests, amina, List.of("Education", "Career Development", "Volunteering"));
                ensureUserInterests(interests, userInterests, nimalan, List.of("Sports", "Community Development"));
                ensureUserInterests(interests, userInterests, learner, List.of("Technology", "Education", "Career Development"));
                ensureUserInterests(interests, userInterests, dilani, List.of("Technology", "Arts and Culture", "Career Development"));
                ensureUserInterests(interests, userInterests, praveen, List.of("Entrepreneurship", "Technology", "Community Development"));
                ensureUserInterests(interests, userInterests, yathursan, List.of("Technology", "Education"));
                ensureUserInterests(interests, userInterests, meera, List.of("Arts and Culture", "Education", "Volunteering"));
                ensureUserInterests(interests, userInterests, fathima, List.of("Entrepreneurship", "Volunteering", "Community Development"));

                // 4. Verification Requests (Approved, Pending, More Info)
                ensureVerification(verifications, kavitha, VerificationType.EDUCATION, "Ph.D. in Applied Mathematics — University of Jaffna",
                        "Doctoral degree verified against University of Jaffna alumni registry.", "REG-UOJ-2019-441", VerificationStatus.APPROVED, admin, "Verified academic credential.");
                ensureVerification(verifications, tharindu, VerificationType.PROFESSIONAL_EXPERIENCE, "Principal Software Architect — LankaCloud Systems",
                        "Employment and leadership verification submitted via official company letterhead.", "EMP-LCS-2021-089", VerificationStatus.APPROVED, admin, "Confirmed employment record.");
                ensureVerification(verifications, amina, VerificationType.TRAINING_CERTIFICATE, "TESOL & Career Facilitation Certification",
                        "Accredited English & Career Readiness trainer certification.", "CERT-TESOL-2022-118", VerificationStatus.APPROVED, admin, "Certificate validated.");
                ensureVerification(verifications, dilani, VerificationType.TECHNICAL_SKILL, "W3C Web Accessibility & Design Systems Lead",
                        "Verified portfolio and accessibility audit track record.", "CERT-WAI-2024-312", VerificationStatus.APPROVED, admin, "Verified portfolio credentials.");
                ensureVerification(verifications, praveen, VerificationType.EDUCATION, "Ph.D. in Agricultural Engineering — Peradeniya",
                        "Faculty registry verification for precision agriculture research.", "REG-UOP-2018-204", VerificationStatus.APPROVED, admin, "Verified doctoral record.");
                ensureVerification(verifications, learner, VerificationType.EDUCATION, "B.Sc. ICT Undergraduate — University of Vavuniya",
                        "Current student enrollment letter for 2026 academic year.", "STU-UOV-2023-077", VerificationStatus.PENDING, null, null);
                ensureVerification(verifications, yathursan, VerificationType.TRAINING_CERTIFICATE, "Certified Cloud Security Practitioner",
                        "Security operations certification pending transcript check.", "SEC-CCSP-2025-512", VerificationStatus.PENDING, null, null);

                // 5. Active Mentorship Offers
                MentorshipOffer javaOffer = ensureOffer(offers, tharindu, "Production Java & Spring Boot Architecture Mentorship",
                        "Weekly 1-on-1 code reviews, system design walkthroughs, and backend portfolio mentoring for Sri Lankan CS/ICT undergraduates.",
                        TalentCategory.TECHNOLOGY_DIGITAL_SKILLS, Set.of(java, spring), "9 years building high-throughput Java platforms across APAC.",
                        "Saturdays 10:00 AM – 1:00 PM IST", MentorshipMode.ONLINE, "Colombo / Remote");
                MentorshipOffer stemOffer = ensureOffer(offers, kavitha, "A/L & University STEM Quantitative Mastery",
                        "Structured mentorship for students preparing for Engineering/Science entrance exams or mastering university calculus and data analysis.",
                        TalentCategory.EDUCATION_LEARNING, Set.of(math, dataScience), "Senior Lecturer with 9+ years of university teaching experience.",
                        "Weekdays 5:30 PM – 7:30 PM IST", MentorshipMode.BOTH, "Vavuniya");
                ensureOffer(offers, amina, "Career Readiness, CV Craft & English Fluency Lab",
                        "Hands-on mock interviews, scholarship essay reviews, and spoken English confidence sessions for graduates.",
                        TalentCategory.CAREER_PROFESSIONAL_DEVELOPMENT, Set.of(english, career), "Coached 400+ early-career professionals into local & remote roles.",
                        "Tuesdays & Thursdays 6:00 PM IST", MentorshipMode.BOTH, "Vavuniya");
                ensureOffer(offers, nimalan, "District Youth Athletics & Leadership Conditioning",
                        "Personalized training schedules, discipline mentoring, and competitive readiness for student athletes in Vavuniya.",
                        TalentCategory.SPORTS_COACHING, Set.of(coaching), "8 years coaching Northern Province district & national qualifiers.",
                        "Mornings 6:00 AM – 8:00 AM", MentorshipMode.IN_PERSON, "Vavuniya Municipal Ground");
                ensureOffer(offers, dilani, "Frontend Craft, TypeScript & UI/UX Portfolio Critique",
                        "Transform student web projects into polished, accessible product portfolios ready for international engineering teams.",
                        TalentCategory.TECHNOLOGY_DIGITAL_SKILLS, Set.of(uiux, typescript), "7 years leading product design and React systems.",
                        "Sundays 4:00 PM – 6:30 PM IST", MentorshipMode.ONLINE, "Kandy / Remote");
                ensureOffer(offers, praveen, "Smart Agri-Tech & Rural Cooperative Innovation",
                        "Guidance for students and young farmers building sensor-driven irrigation, yield analytics, and sustainable agri-ventures.",
                        TalentCategory.ENTREPRENEURSHIP, Set.of(agritech, dataScience), "Led 180+ dry-zone precision farming transformations.",
                        "Fridays 3:00 PM – 5:00 PM IST", MentorshipMode.BOTH, "Vavuniya");
                ensureOffer(offers, yathursan, "API Security, DevSecOps & Cloud Hardening Clinic",
                        "Practical threat modeling, JWT security, OWASP auditing, and Docker deployment reviews for full-stack builders.",
                        TalentCategory.TECHNOLOGY_DIGITAL_SKILLS, Set.of(cyber, spring), "6 years running production security audits.",
                        "Wednesdays 7:00 PM – 8:30 PM IST", MentorshipMode.ONLINE, "Jaffna / Remote");
                ensureOffer(offers, fathima, "Social Enterprise Pitch & Micro-Grant Readiness",
                        "From community problem discovery to budget validation and donor pitch decks for emerging Northern founders.",
                        TalentCategory.ENTREPRENEURSHIP, Set.of(leadership, career), "Incubated 45+ community-led ventures across Mannar & Vavuniya.",
                        "Saturdays 3:00 PM – 5:00 PM IST", MentorshipMode.BOTH, "Mannar / Vavuniya");

                // 6. Published Opportunities
                Opportunity javaIntern = ensureOpportunity(opportunities, org, "Junior Java & Spring Boot Engineering Internship",
                        "Join our Vavuniya engineering studio for a 6-month paid internship building civic-tech APIs with Java 21, Spring Boot, and MySQL.",
                        "Vavuniya Tech & Civic Hub", OpportunityCategory.INTERNSHIP, "6-Month Paid Internship", "Vavuniya", false,
                        "Final-year ICT/CS undergraduates or recent graduates in Northern Province.",
                        Set.of("Java", "Spring Boot", "SQL", "Git"), "B.Sc. / HND in Computing (in progress or completed)",
                        "https://growlink.lk/apply/vavuniya-java-intern", "careers@vavuniyatechhub.lk", LocalDate.now().plusDays(45));
                Opportunity volunteerOpp = ensureOpportunity(opportunities, org, "Vavuniya Digital Literacy & Coding Volunteers",
                        "Partner with rural schools around Vavuniya to teach foundational HTML, CSS, Java, and safe digital productivity to O/L students.",
                        "Northern Youth Empowerment Network", OpportunityCategory.VOLUNTEERING, "Weekend Civic Program", "Vavuniya", false,
                        "University students, teachers, or tech professionals able to commit 4 hours on Saturdays.",
                        Set.of("English Communication", "Java", "React"), "Teaching passion & community commitment",
                        "https://growlink.lk/apply/vavuniya-digital-volunteers", "volunteer@nyen.lk", LocalDate.now().plusDays(30));
                Opportunity fellowship = ensureOpportunity(opportunities, tharindu, "Sri Lanka Cloud & AI Engineering Fellowship Scholarship",
                        "Full tuition scholarship plus cloud lab credits and 1-on-1 mentorship for high-potential regional developers.",
                        "LankaCloud Foundation", OpportunityCategory.SCHOLARSHIP, "Full Fellowship", "Colombo / Remote", true,
                        "Open to Sri Lankan residents aged 18–28 demonstrating strong programming fundamentals.",
                        Set.of("Java", "Spring Boot", "Data Analysis"), "Strong portfolio or academic record",
                        "https://growlink.lk/apply/cloud-fellowship", "fellowships@lankacloud.lk", LocalDate.now().plusDays(60));
                ensureOpportunity(opportunities, kavitha, "Northern STEM & Data Analytics Bootcamp",
                        "4-week intensive training cohort covering Python, SQL, statistical reasoning, and real-world community dataset projects.",
                        "University of Vavuniya Outreach", OpportunityCategory.TRAINING, "4-Week Cohort", "Vavuniya", false,
                        "Open to undergraduates, teachers, and career switchers.",
                        Set.of("Data Analysis", "Applied Mathematics"), "Basic quantitative literacy",
                        "https://growlink.lk/apply/stem-bootcamp", "outreach@vavuniya-stem.lk", LocalDate.now().plusDays(25));
                ensureOpportunity(opportunities, org, "Vavuniya Youth Social Innovation Hackathon 2026",
                        "48-hour community hackathon tackling local education access, agriculture logistics, and youth employment with seed grants.",
                        "GrowLink Community Partners", OpportunityCategory.HACKATHON, "48-Hour Hackathon", "Vavuniya", false,
                        "Teams of 2–4 students, designers, and developers.",
                        Set.of("React", "Java", "Career Coaching"), "Open to all community builders",
                        "https://growlink.lk/apply/vavuniya-hackathon", "hello@growlink.lk", LocalDate.now().plusDays(35));
                ensureOpportunity(opportunities, dilani, "Associate React & TypeScript Product Engineer",
                        "Remote-friendly full-time role building accessible education dashboards and design systems with modern TypeScript & Tailwind.",
                        "Serendib Digital Studio", OpportunityCategory.JOB, "Full-Time Role", "Kandy / Remote", true,
                        "1+ years React/TypeScript experience or standout final-year capstone project.",
                        Set.of("React", "TypeScript", "UI/UX Design"), "Computing degree or equivalent portfolio",
                        "https://growlink.lk/apply/serendib-frontend", "talent@serendibstudio.lk", LocalDate.now().plusDays(40));
                ensureOpportunity(opportunities, praveen, "Dry-Zone Smart Agriculture Field Innovation Grant",
                        "Seed funding & technical mentorship for student teams prototyping solar irrigation and crop analytics in Vavuniya.",
                        "Northern Agronomy Collective", OpportunityCategory.COMPETITION, "Innovation Grant", "Vavuniya", false,
                        "Youth innovators, engineering students, and farming cooperatives.",
                        Set.of("Agri-Tech & IoT", "Data Analysis", "Venture Strategy"), "Concept note & 3-minute pitch",
                        "https://growlink.lk/apply/agritech-grant", "grants@northernagronomy.lk", LocalDate.now().plusDays(50));
                ensureOpportunity(opportunities, yathursan, "Sri Lanka Secure Cloud & DevSecOps Summit",
                        "Full-day hands-on security workshop covering OWASP API Top 10, container hardening, and career paths in cybersecurity.",
                        "CeylonSec Labs", OpportunityCategory.EVENT, "Community Workshop", "Jaffna / Hybrid", true,
                        "Open to university students, system admins, and backend engineers.",
                        Set.of("Cybersecurity", "Spring Boot"), "Basic Linux & web knowledge",
                        "https://growlink.lk/apply/ceylonsec-summit", "events@ceylonsec.lk", LocalDate.now().plusDays(20));
                ensureOpportunity(opportunities, nimalan, "Northern Provincial Youth Athletics Talent Camp",
                        "Two-week residential sports conditioning and sprint biomechanics camp preparing school athletes for national trials.",
                        "Vavuniya District Sports Council", OpportunityCategory.TRAINING, "Sports Camp", "Vavuniya", false,
                        "District-level student athletes aged 15–21.",
                        Set.of("Athletic Coaching"), "School or club coach endorsement",
                        "https://growlink.lk/apply/athletics-camp", "sports@vavuniya.gov.lk", LocalDate.now().plusDays(18));
                ensureOpportunity(opportunities, fathima, "Women & Youth Community Enterprise Accelerator",
                        "10-week practical venture accelerator with micro-grants and bilingual business coaching across Mannar and Vavuniya.",
                        "Northern Enterprise Network", OpportunityCategory.SCHOLARSHIP, "Venture Accelerator", "Mannar / Vavuniya", false,
                        "Early-stage social entrepreneurs and community cooperatives.",
                        Set.of("Venture Strategy", "English Communication"), "Early business concept",
                        "https://growlink.lk/apply/enterprise-accelerator", "apply@northernenterprise.lk", LocalDate.now().plusDays(55));

                // 7. Enrich Learner Workspace (Mentorship Requests, Saved Opps, Application Tracker, Preferences)
                if (requests.findSent(learner.getEmail(), null, PageRequest.of(0, 5)).isEmpty()) {
                    MentorshipRequest r1 = new MentorshipRequest();
                    r1.setOffer(javaOffer);
                    r1.setMentor(tharindu);
                    r1.setMentee(learner);
                    r1.setMessage("Hi Tharindu, I am a final-year ICT student at University of Vavuniya building a Spring Boot community platform and would love architecture code reviews.");
                    r1.setGoals("Master Spring Security, production JPA tuning, and prepare for backend engineering interviews.");
                    r1.setPreferredMode(MentorshipMode.ONLINE);
                    r1.setStatus(MentorshipRequestStatus.ACCEPTED);
                    requests.save(r1);

                    MentorshipRequest r2 = new MentorshipRequest();
                    r2.setOffer(stemOffer);
                    r2.setMentor(kavitha);
                    r2.setMentee(learner);
                    r2.setMessage("Hello Dr. Kavitha, seeking guidance on quantitative evaluation metrics for our AI matching algorithm.");
                    r2.setGoals("Validate scoring weights and statistical reasoning.");
                    r2.setPreferredMode(MentorshipMode.BOTH);
                    r2.setStatus(MentorshipRequestStatus.PENDING);
                    requests.save(r2);
                }

                if (!savedRepo.existsByUser_EmailAndOpportunityId(learner.getEmail(), javaIntern.getId())) {
                    SavedOpportunity s1 = new SavedOpportunity();
                    s1.setUser(learner);
                    s1.setOpportunity(javaIntern);
                    savedRepo.save(s1);
                }
                if (!savedRepo.existsByUser_EmailAndOpportunityId(learner.getEmail(), fellowship.getId())) {
                    SavedOpportunity s2 = new SavedOpportunity();
                    s2.setUser(learner);
                    s2.setOpportunity(fellowship);
                    savedRepo.save(s2);
                }

                if (!applicationRepo.existsByUser_EmailAndOpportunityId(learner.getEmail(), javaIntern.getId())) {
                    OpportunityApplication app1 = new OpportunityApplication();
                    app1.setUser(learner);
                    app1.setOpportunity(javaIntern);
                    app1.setStatus(OpportunityApplicationStatus.APPLIED);
                    app1.setAppliedAt(Instant.now());
                    app1.setNotes("Submitted GitHub portfolio and University of Vavuniya transcript; follow up next week.");
                    applicationRepo.save(app1);
                }
                if (!applicationRepo.existsByUser_EmailAndOpportunityId(learner.getEmail(), volunteerOpp.getId())) {
                    OpportunityApplication app2 = new OpportunityApplication();
                    app2.setUser(learner);
                    app2.setOpportunity(volunteerOpp);
                    app2.setStatus(OpportunityApplicationStatus.INTERESTED);
                    app2.setNotes("Planning Saturday Java & HTML lab session outline for local school students.");
                    applicationRepo.save(app2);
                }

                if (preferenceRepo.findByUser_Email(learner.getEmail()).isEmpty()) {
                    RecommendationPreference pref = new RecommendationPreference();
                    pref.setUser(learner);
                    pref.setPreferredCategories(new LinkedHashSet<>(List.of("INTERNSHIP", "SCHOLARSHIP", "TECHNOLOGY_DIGITAL_SKILLS", "VOLUNTEERING")));
                    pref.setPreferredLocations(new LinkedHashSet<>(List.of("Vavuniya", "Colombo", "Remote")));
                    pref.setInterestedSkills(new LinkedHashSet<>(List.of("Java", "Spring Boot", "React", "TypeScript")));
                    pref.setLearningInterests(new LinkedHashSet<>(List.of("Software Engineering", "Cloud Architecture", "Community Impact")));
                    pref.setLearningGoals(new LinkedHashSet<>(List.of("Secure Java backend internship", "Contribute to Vavuniya tech literacy")));
                    pref.setRemotePreference(RemotePreference.ANY);
                    preferenceRepo.save(pref);
                }

                // 8. Sample Content Reports & Audit Logs for Admin Console
                if (reports.count() == 0) {
                    reports.save(new ContentReport(learner, ReportTargetType.OPPORTUNITY, javaIntern.getId(),
                            "Verify deadline extension", "Checking whether the application deadline for Vavuniya civic listing reflects the updated cohort schedule."));
                    ContentReport resolvedReport = new ContentReport(amina, ReportTargetType.OPPORTUNITY, volunteerOpp.getId(),
                            "Confirm weekend venue details", "Requested venue confirmation for rural school outreach.");
                    resolvedReport.resolve(ReportStatus.RESOLVED, admin, "Confirmed with Vavuniya Tech Hub coordinator; venue address verified.");
                    reports.save(resolvedReport);
                }

                if (auditRepo.count() == 0) {
                    auditRepo.save(new AdminAuditLog(admin.getEmail(), "VERIFICATION_APPROVED", "VERIFICATION", "1",
                            "Approved doctoral credential for Dr. Kavitha Sivanathan"));
                    auditRepo.save(new AdminAuditLog(admin.getEmail(), "VERIFICATION_APPROVED", "VERIFICATION", "2",
                            "Approved Principal Architect employment claim for Tharindu Jayasinghe"));
                    auditRepo.save(new AdminAuditLog(admin.getEmail(), "REPORT_RESOLVED", "OPPORTUNITY", volunteerOpp.getId().toString(),
                            "Confirmed weekend outreach venue with Vavuniya Tech Hub"));
                }

                // 9. Community Services & Volunteering Initiatives (Module 9)
                CommunityServiceRequest stemDrive = ensureCommunityService(communityRepo, kavitha,
                        "Vavuniya Rural School STEM & Coding Lab Setup",
                        "Equip 3 rural schools in Vavuniya South with Linux workstations, offline STEM curricula, and weekend student mentor sessions.",
                        "University of Vavuniya Outreach", "EDUCATION", "Vavuniya South", LocalDate.now().plusDays(14), 12, 6,
                        Set.of("Java", "Applied Mathematics", "English Communication"));
                ensureCommunityService(communityRepo, praveen,
                        "Dry-Zone Tank Restoration & Agro-Ecology Mapping",
                        "Community field survey and water-conservation data mapping alongside local farming families across Vavuniya.",
                        "Northern Agronomy Collective", "ENVIRONMENT", "Vavuniya", LocalDate.now().plusDays(21), 20, 5,
                        Set.of("Agri-Tech & IoT", "Data Analysis"));
                ensureCommunityService(communityRepo, amina,
                        "Free O/L English & Career Confidence Camp",
                        "Interactive spoken-English workshops and scholarship awareness clinics for 80+ secondary students.",
                        "Northern Skills Academy", "EDUCATION", "Vavuniya", LocalDate.now().plusDays(10), 8, 4,
                        Set.of("English Communication", "Career Coaching"));
                ensureCommunityService(communityRepo, nimalan,
                        "District Youth Athletics Equipment & Coaching Day",
                        "Organize school track clinics, basic sports nutrition briefings, and youth leadership games.",
                        "Vavuniya District Sports Council", "YOUTH_SPORTS", "Vavuniya Municipal Ground", LocalDate.now().plusDays(16), 10, 4,
                        Set.of("Athletic Coaching"));
                ensureCommunityService(communityRepo, org,
                        "Bilingual Civic Digital Literacy Clinic for Elders",
                        "One-on-one help teaching online banking safety, digital ID portals, and scam awareness.",
                        "Vavuniya Tech & Civic Hub", "TECHNOLOGY", "Vavuniya Town Hall", LocalDate.now().plusDays(12), 15, 3,
                        Set.of("Cybersecurity", "English Communication"));

                if (volunteerRepo.findByService_IdAndVolunteer_Email(stemDrive.getId(), learner.getEmail()).isEmpty()) {
                    CommunityVolunteer v = new CommunityVolunteer();
                    v.setService(stemDrive);
                    v.setVolunteer(learner);
                    v.setNote("Happy to assist with Linux setup and foundational Java exercises.");
                    v.setStatus(VolunteerParticipationStatus.REGISTERED);
                    volunteerRepo.save(v);
                }
            }
        };
    }

    private CommunityServiceRequest ensureCommunityService(
            CommunityServiceRequestRepository repo, User creator, String title, String desc, String orgName,
            String category, String location, LocalDate serviceDate, int needed, int hours, Set<String> reqSkills) {
        return repo.findByCreatedBy_EmailOrderByCreatedAtDesc(creator.getEmail()).stream()
                .filter(existing -> existing.getTitle().equalsIgnoreCase(title))
                .findFirst()
                .orElseGet(() -> {
                    CommunityServiceRequest s = new CommunityServiceRequest();
                    s.setCreatedBy(creator);
                    s.setTitle(title);
                    s.setDescription(desc);
                    s.setOrganizationName(orgName);
                    s.setCategory(category);
                    s.setLocation(location);
                    s.setServiceDate(serviceDate);
                    s.setVolunteersNeeded(needed);
                    s.setEstimatedHours(hours);
                    s.setRequiredSkills(new LinkedHashSet<>(reqSkills));
                    s.setStatus(CommunityServiceStatus.OPEN);
                    return repo.save(s);
                });
    }

    private User ensureUser(UserRepository users, String name, String email, String passHash, String location, UserRole role, UserStatus status) {
        return users.findByEmailIgnoreCase(email).orElseGet(() -> {
            User u = new User();
            u.setFullName(name);
            u.setEmail(email);
            u.setPassword(passHash);
            u.setLocation(location);
            u.setRole(role);
            u.setStatus(status);
            return users.save(u);
        });
    }

    private void ensureProfile(UserProfileRepository profiles, User user, String location, String country, ProfileVisibility visibility, String bio) {
        profiles.findByUser_Email(user.getEmail()).orElseGet(() -> {
            UserProfile p = new UserProfile();
            p.setUser(user);
            p.setLocation(location);
            p.setCountry(country);
            p.setVisibility(visibility);
            p.setBio(bio);
            return profiles.save(p);
        });
    }

    private Skill ensureSkill(SkillRepository skills, String name, String category) {
        return skills.findByNameIgnoreCase(name).orElseGet(() -> {
            Skill s = new Skill();
            s.setName(name);
            s.setCategory(category);
            return skills.save(s);
        });
    }

    private void ensureUserSkill(UserSkillRepository repo, User user, Skill skill, ProficiencyLevel level, int years, String desc) {
        if (repo.existsForUserAndSkillName(user.getEmail(), skill.getName())) return;
        UserSkill us = new UserSkill();
        us.setUser(user);
        us.setSkill(skill);
        us.setProficiencyLevel(level);
        us.setYearsOfExperience(years);
        us.setDescription(desc);
        repo.save(us);
    }

    private void ensureEducation(EducationRepository repo, User user, String inst, String qual, String field, int start, int end, boolean current, String desc) {
        if (!repo.findByUser_EmailOrderByStartYearDesc(user.getEmail()).isEmpty()) return;
        Education e = new Education();
        e.setUser(user);
        e.setInstitutionName(inst);
        e.setQualification(qual);
        e.setFieldOfStudy(field);
        e.setStartYear(start);
        e.setEndYear(end);
        e.setCurrentlyStudying(current);
        e.setDescription(desc);
        repo.save(e);
    }

    private void ensureExperience(WorkExperienceRepository repo, User user, String title, String org, String type, LocalDate start, LocalDate end, boolean current, String desc) {
        if (!repo.findByUser_EmailOrderByStartDateDesc(user.getEmail()).isEmpty()) return;
        WorkExperience w = new WorkExperience();
        w.setUser(user);
        w.setJobTitle(title);
        w.setOrganization(org);
        w.setEmploymentType(type);
        w.setStartDate(start);
        w.setEndDate(end);
        w.setCurrentlyWorking(current);
        w.setDescription(desc);
        repo.save(w);
    }

    private void ensureUserInterests(InterestRepository interests, UserInterestRepository userInterests, User user, List<String> names) {
        if (!userInterests.findByUser_EmailOrderByInterestNameAsc(user.getEmail()).isEmpty()) return;
        for (String name : names) {
            interests.findByNameIgnoreCase(name).ifPresent(interest -> {
                UserInterest ui = new UserInterest();
                ui.setUser(user);
                ui.setInterest(interest);
                userInterests.save(ui);
            });
        }
    }

    private void ensureVerification(VerificationRequestRepository repo, User user, VerificationType type, String title, String desc,
            String ref, VerificationStatus status, User reviewer, String notes) {
        boolean exists = repo.findByUser_EmailOrderBySubmittedAtDesc(user.getEmail()).stream()
                .anyMatch(item -> item.getClaimTitle().equalsIgnoreCase(title));
        if (exists) return;
        VerificationRequest v = new VerificationRequest(user, type, title, desc, ref);
        if (status != VerificationStatus.PENDING && reviewer != null) {
            v.review(status, reviewer, notes);
        }
        repo.save(v);
    }

    private MentorshipOffer ensureOffer(MentorshipOfferRepository repo, User mentor, String title, String desc, TalentCategory cat,
            Set<Skill> skillSet, String exp, String avail, MentorshipMode mode, String location) {
        return repo.findByMentor_EmailOrderByUpdatedAtDesc(mentor.getEmail()).stream()
                .filter(existing -> existing.getTitle().equalsIgnoreCase(title))
                .findFirst()
                .orElseGet(() -> {
                    MentorshipOffer offer = new MentorshipOffer();
                    offer.setMentor(mentor);
                    offer.setTitle(title);
                    offer.setDescription(desc);
                    offer.setCategory(cat);
                    offer.setSkills(new LinkedHashSet<>(skillSet));
                    offer.setExperience(exp);
                    offer.setAvailability(avail);
                    offer.setPreferredMode(mode);
                    offer.setLocation(location);
                    offer.setStatus(MentorshipOfferStatus.ACTIVE);
                    return repo.save(offer);
                });
    }

    private Opportunity ensureOpportunity(OpportunityRepository repo, User creator, String title, String desc, String orgName,
            OpportunityCategory cat, String type, String loc, boolean remote, String elig, Set<String> reqSkills,
            String qual, String appUrl, String contact, LocalDate deadline) {
        return repo.findByCreatedBy_Email(creator.getEmail(), PageRequest.of(0, 50))
                .getContent().stream()
                .filter(existing -> existing.getTitle().equalsIgnoreCase(title))
                .findFirst()
                .orElseGet(() -> {
                    Opportunity opp = new Opportunity();
                    opp.setCreatedBy(creator);
                    opp.setTitle(title);
                    opp.setDescription(desc);
                    opp.setOrganizationName(orgName);
                    opp.setCategory(cat);
                    opp.setOpportunityType(type);
                    opp.setLocation(loc);
                    opp.setRemote(remote);
                    opp.setEligibility(elig);
                    opp.setRequiredSkills(new LinkedHashSet<>(reqSkills));
                    opp.setQualification(qual);
                    opp.setApplicationUrl(appUrl);
                    opp.setContactInformation(contact);
                    opp.setStartDate(LocalDate.now().plusDays(14));
                    opp.setDeadline(deadline);
                    opp.setStatus(OpportunityStatus.PUBLISHED);
                    return repo.save(opp);
                });
    }
}
