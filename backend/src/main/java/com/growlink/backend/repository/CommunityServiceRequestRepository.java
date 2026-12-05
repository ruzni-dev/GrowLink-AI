package com.growlink.backend.repository;

import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.growlink.backend.entity.CommunityServiceRequest;
import com.growlink.backend.entity.CommunityServiceStatus;

public interface CommunityServiceRequestRepository extends JpaRepository<CommunityServiceRequest, Long> {
    @Query("""
            select s from CommunityServiceRequest s
            where (:status is null or s.status = :status)
              and (:category is null or upper(s.category) = upper(:category))
              and (:location is null or lower(s.location) like lower(concat('%', :location, '%')))
              and (:q is null or lower(s.title) like lower(concat('%', :q, '%'))
                   or lower(s.description) like lower(concat('%', :q, '%'))
                   or lower(s.organizationName) like lower(concat('%', :q, '%')))
            order by s.createdAt desc
            """)
    Page<CommunityServiceRequest> search(
            @Param("q") String q,
            @Param("category") String category,
            @Param("location") String location,
            @Param("status") CommunityServiceStatus status,
            Pageable pageable);

    List<CommunityServiceRequest> findByCreatedBy_EmailOrderByCreatedAtDesc(String email);

    long countByStatus(CommunityServiceStatus status);
}
