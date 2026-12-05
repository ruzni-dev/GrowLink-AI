package com.growlink.backend.controller;

import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import com.growlink.backend.dto.CommunityServiceCreateRequest;
import com.growlink.backend.dto.CommunityServiceResponse;
import com.growlink.backend.dto.CommunityVolunteerRequest;
import com.growlink.backend.dto.CommunityVolunteerResponse;
import com.growlink.backend.entity.*;
import com.growlink.backend.repository.CommunityServiceRequestRepository;
import com.growlink.backend.repository.CommunityVolunteerRepository;
import com.growlink.backend.repository.UserRepository;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/community")
@Validated
public class CommunityController {
    private final CommunityServiceRequestRepository services;
    private final CommunityVolunteerRepository volunteers;
    private final UserRepository users;

    public CommunityController(
            CommunityServiceRequestRepository services,
            CommunityVolunteerRepository volunteers,
            UserRepository users) {
        this.services = services;
        this.volunteers = volunteers;
        this.users = users;
    }

    @GetMapping("/services")
    @Transactional(readOnly = true)
    public Page<CommunityServiceResponse> listServices(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) CommunityServiceStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size,
            Authentication authentication) {
        String email = authentication == null ? null : authentication.getName();
        return services.search(
                        blankToNull(q),
                        blankToNull(category),
                        blankToNull(location),
                        status,
                        PageRequest.of(Math.max(0, page), Math.min(50, Math.max(1, size))))
                .map(service -> toResponse(service, email));
    }

    @GetMapping("/services/{id}")
    @Transactional(readOnly = true)
    public CommunityServiceResponse getService(@PathVariable Long id, Authentication authentication) {
        CommunityServiceRequest service = services.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Community service not found"));
        return toResponse(service, authentication == null ? null : authentication.getName());
    }

    @PostMapping("/services")
    @Transactional
    public ResponseEntity<CommunityServiceResponse> createService(
            @Valid @RequestBody CommunityServiceCreateRequest request,
            Authentication authentication) {
        User user = requireActiveUser(authentication.getName());
        CommunityServiceRequest entity = new CommunityServiceRequest();
        entity.setTitle(request.title().trim());
        entity.setDescription(request.description().trim());
        entity.setOrganizationName(request.organizationName().trim());
        entity.setCategory(request.category().trim().toUpperCase());
        entity.setLocation(request.location().trim());
        entity.setServiceDate(request.serviceDate());
        entity.setVolunteersNeeded(request.volunteersNeeded());
        entity.setEstimatedHours(request.estimatedHours());
        entity.setRequiredSkills(cleanSkills(request.requiredSkills()));
        entity.setStatus(CommunityServiceStatus.OPEN);
        entity.setCreatedBy(user);
        CommunityServiceRequest saved = services.save(entity);
        return ResponseEntity.status(HttpStatus.CREATED).body(toResponse(saved, user.getEmail()));
    }

    @PostMapping("/services/{id}/volunteer")
    @Transactional
    public CommunityServiceResponse volunteer(
            @PathVariable Long id,
            @Valid @RequestBody(required = false) CommunityVolunteerRequest request,
            Authentication authentication) {
        User user = requireActiveUser(authentication.getName());
        CommunityServiceRequest service = services.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Community service not found"));
        if (service.getStatus() == CommunityServiceStatus.COMPLETED || service.getStatus() == CommunityServiceStatus.CANCELLED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This community service is no longer accepting volunteers");
        }
        CommunityVolunteer existing = volunteers.findByService_IdAndVolunteer_Email(id, user.getEmail()).orElse(null);
        if (existing != null && existing.getStatus() != VolunteerParticipationStatus.CANCELLED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "You have already joined this community initiative");
        }
        CommunityVolunteer record = existing == null ? new CommunityVolunteer() : existing;
        record.setService(service);
        record.setVolunteer(user);
        record.setStatus(VolunteerParticipationStatus.REGISTERED);
        record.setNote(request == null || request.note() == null || request.note().isBlank() ? null : request.note().trim());
        volunteers.save(record);
        return toResponse(service, user.getEmail());
    }

    @DeleteMapping("/services/{id}/volunteer")
    @Transactional
    public CommunityServiceResponse leaveService(@PathVariable Long id, Authentication authentication) {
        User user = requireActiveUser(authentication.getName());
        CommunityServiceRequest service = services.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Community service not found"));
        CommunityVolunteer existing = volunteers.findByService_IdAndVolunteer_Email(id, user.getEmail())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Volunteer registration not found"));
        existing.setStatus(VolunteerParticipationStatus.CANCELLED);
        volunteers.save(existing);
        return toResponse(service, user.getEmail());
    }

    @PatchMapping("/services/{id}/complete")
    @Transactional
    public CommunityServiceResponse completeService(@PathVariable Long id, Authentication authentication) {
        User user = requireActiveUser(authentication.getName());
        CommunityServiceRequest service = services.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Community service not found"));
        if (!service.getCreatedBy().getId().equals(user.getId()) && user.getRole() != UserRole.ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only the organizer or administrator can mark this completed");
        }
        service.setStatus(CommunityServiceStatus.COMPLETED);
        List<CommunityVolunteer> joined = volunteers.findByService_Id(id);
        for (CommunityVolunteer v : joined) {
            if (v.getStatus() == VolunteerParticipationStatus.REGISTERED) {
                v.setStatus(VolunteerParticipationStatus.COMPLETED);
                v.setHoursContributed(service.getEstimatedHours());
            }
        }
        return toResponse(service, user.getEmail());
    }

    @GetMapping("/my-volunteering")
    @Transactional(readOnly = true)
    public Map<String, Object> myVolunteering(Authentication authentication) {
        List<CommunityVolunteerResponse> participations = volunteers
                .findByVolunteer_EmailOrderByJoinedAtDesc(authentication.getName())
                .stream()
                .filter(v -> v.getStatus() != VolunteerParticipationStatus.CANCELLED)
                .map(v -> new CommunityVolunteerResponse(
                        v.getId(),
                        v.getService().getId(),
                        v.getService().getTitle(),
                        v.getService().getOrganizationName(),
                        v.getService().getLocation(),
                        v.getService().getServiceDate(),
                        v.getStatus(),
                        v.getHoursContributed(),
                        v.getNote(),
                        v.getJoinedAt()))
                .toList();
        int totalHours = participations.stream().mapToInt(CommunityVolunteerResponse::hoursContributed).sum();
        return Map.of("items", participations, "totalHours", totalHours);
    }

    private CommunityServiceResponse toResponse(CommunityServiceRequest service, String currentEmail) {
        long joinedCount = volunteers.countByService_IdAndStatusNot(service.getId(), VolunteerParticipationStatus.CANCELLED);
        boolean joined = currentEmail != null && volunteers.findByService_IdAndVolunteer_Email(service.getId(), currentEmail)
                .map(v -> v.getStatus() != VolunteerParticipationStatus.CANCELLED)
                .orElse(false);
        boolean owner = currentEmail != null && service.getCreatedBy().getEmail().equalsIgnoreCase(currentEmail);
        return new CommunityServiceResponse(
                service.getId(),
                service.getTitle(),
                service.getDescription(),
                service.getOrganizationName(),
                service.getCategory(),
                service.getLocation(),
                service.getServiceDate(),
                service.getVolunteersNeeded(),
                joinedCount,
                service.getEstimatedHours(),
                Set.copyOf(service.getRequiredSkills()),
                service.getStatus(),
                service.getCreatedBy().getFullName(),
                joined,
                owner,
                service.getCreatedAt());
    }

    private User requireActiveUser(String email) {
        User user = users.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        if (user.getStatus() != UserStatus.ACTIVE) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Active account required");
        }
        return user;
    }

    private String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    private Set<String> cleanSkills(Set<String> input) {
        if (input == null) return Set.of();
        Set<String> clean = new LinkedHashSet<>();
        for (String item : input) {
            if (item != null && !item.isBlank()) clean.add(item.trim());
        }
        return clean;
    }
}
