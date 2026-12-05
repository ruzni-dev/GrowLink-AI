package com.growlink.backend.repository;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import com.growlink.backend.entity.ContentReport;
import com.growlink.backend.entity.ReportStatus;

public interface ContentReportRepository extends JpaRepository<ContentReport, Long> {
    long countByStatus(ReportStatus status);

    List<ContentReport> findByReporter_EmailOrderByCreatedAtDesc(String email);

    Page<ContentReport> findByStatusOrderByCreatedAtDesc(ReportStatus status, Pageable pageable);

    Page<ContentReport> findAllByOrderByCreatedAtDesc(Pageable pageable);
}
