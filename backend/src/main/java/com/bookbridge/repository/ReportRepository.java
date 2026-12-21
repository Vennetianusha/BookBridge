package com.bookbridge.repository;

import com.bookbridge.entity.Report;
import com.bookbridge.enums.ReportStatus;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ReportRepository extends JpaRepository<Report, Long> {
    long countByStatus(ReportStatus status);
}
