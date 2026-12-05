package com.growlink.backend.repository;

import java.util.List;
import java.util.Optional;
import java.util.Collection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import com.growlink.backend.entity.UserSkill;

public interface UserSkillRepository extends JpaRepository<UserSkill, Long> {
    List<UserSkill> findByUser_EmailOrderBySkillNameAsc(String email);
    Optional<UserSkill> findByIdAndUser_Email(Long id, String email);
    @Query("select (count(us) > 0) from UserSkill us where lower(us.user.email) = lower(:email) and lower(us.skill.name) = lower(:name)")
    boolean existsForUserAndSkillName(@Param("email") String email, @Param("name") String name);
    List<UserSkill> findByUser_IdInOrderBySkillNameAsc(Collection<Long> userIds);
}
