package com.growlink.backend.repository;

import java.util.List;
import java.util.Optional;
import java.util.Collection;
import org.springframework.data.jpa.repository.JpaRepository;
import com.growlink.backend.entity.UserSkill;

public interface UserSkillRepository extends JpaRepository<UserSkill, Long> {
    List<UserSkill> findByUser_EmailIgnoreCaseOrderBySkillNameAsc(String email);
    Optional<UserSkill> findByIdAndUser_EmailIgnoreCase(Long id, String email);
    boolean existsByUser_EmailIgnoreCaseAndSkillNameIgnoreCase(String email, String name);
    List<UserSkill> findByUser_IdInOrderBySkillNameAsc(Collection<Long> userIds);
}
