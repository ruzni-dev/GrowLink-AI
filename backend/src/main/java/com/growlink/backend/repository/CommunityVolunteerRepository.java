package com.growlink.backend.repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

import com.growlink.backend.entity.CommunityVolunteer;
import com.growlink.backend.entity.VolunteerParticipationStatus;

public interface CommunityVolunteerRepository extends JpaRepository<CommunityVolunteer, Long> {
    Optional<CommunityVolunteer> findByService_IdAndVolunteer_Email(Long serviceId, String email);

    List<CommunityVolunteer> findByVolunteer_EmailOrderByJoinedAtDesc(String email);

    List<CommunityVolunteer> findByService_Id(Long serviceId);

    long countByService_IdAndStatusNot(Long serviceId, VolunteerParticipationStatus excludedStatus);
}
