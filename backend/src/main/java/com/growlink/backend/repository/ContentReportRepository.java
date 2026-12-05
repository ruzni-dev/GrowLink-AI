package com.growlink.backend.repository;
import org.springframework.data.jpa.repository.JpaRepository;
import com.growlink.backend.entity.ContentReport;
import com.growlink.backend.entity.ReportStatus;
public interface ContentReportRepository extends JpaRepository<ContentReport,Long> { long countByStatus(ReportStatus status); }
