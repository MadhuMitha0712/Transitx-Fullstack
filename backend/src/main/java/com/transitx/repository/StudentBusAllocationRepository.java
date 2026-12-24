package com.transitx.repository;

import com.transitx.entity.StudentBusAllocation;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface StudentBusAllocationRepository extends JpaRepository<StudentBusAllocation, Long> {
    Optional<StudentBusAllocation> findByStudentId(Long studentId);
    List<StudentBusAllocation> findByBusIdAndActiveTrue(Long busId);
    List<StudentBusAllocation> findByRouteIdAndActiveTrue(Long routeId);
    long countByBusIdAndActiveTrue(Long busId);
}
