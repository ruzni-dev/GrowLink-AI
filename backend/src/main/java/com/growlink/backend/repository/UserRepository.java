package com.growlink.backend.repository;

import java.util.Optional;
import java.time.Instant;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.Lock;
import jakarta.persistence.LockModeType;
import java.util.List;
import com.growlink.backend.entity.UserStatus;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import com.growlink.backend.entity.User;

public interface UserRepository extends JpaRepository<User, Long>, JpaSpecificationExecutor<User> {

    Optional<User> findByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCase(String email);

    long countByStatus(UserStatus status);

    long countByRole(com.growlink.backend.entity.UserRole role);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    List<User> findByRoleAndStatus(com.growlink.backend.entity.UserRole role, UserStatus status);

    @Query("select u from User u where (:q is null or lower(u.fullName) like lower(concat('%', :q, '%')) or lower(u.email) like lower(concat('%', :q, '%'))) and (:status is null or u.status = :status) and (:fromDate is null or u.createdAt >= :fromDate) and (:toDate is null or u.createdAt < :toDate)")
    Page<User> searchAdminUsers(@Param("q") String query, @Param("status") UserStatus status,
            @Param("fromDate") Instant fromDate, @Param("toDate") Instant toDate, Pageable pageable);
}
