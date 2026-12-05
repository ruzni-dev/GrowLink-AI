package com.growlink.backend.repository;

import java.util.List;
import java.util.Optional;
import java.util.Collection;
import org.springframework.data.jpa.repository.JpaRepository;
import com.growlink.backend.entity.WorkExperience;

public interface WorkExperienceRepository extends JpaRepository<WorkExperience, Long> {
    List<WorkExperience> findByUser_EmailIgnoreCaseOrderByStartDateDesc(String email);
    Optional<WorkExperience> findByIdAndUser_EmailIgnoreCase(Long id, String email);
    List<WorkExperience> findByUser_IdInOrderByStartDateDesc(Collection<Long> userIds);
}
