package com.transitx.repository;

import com.transitx.entity.ApplicationStatus;
import com.transitx.entity.TransportApplication;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TransportApplicationRepository extends JpaRepository<TransportApplication, Long> {
    List<TransportApplication> findByStudentIdOrderByAppliedAtDesc(Long studentId);
    List<TransportApplication> findByStatusOrderByAppliedAtDesc(ApplicationStatus status);
    List<TransportApplication> findAllByOrderByAppliedAtDesc();
    long countByStatus(ApplicationStatus status);
    boolean existsByStudentIdAndAcademicYearAndStatus(Long studentId, String academicYear, ApplicationStatus status);
    boolean existsByRouteId(Long routeId);
}
