package com.transitx.repository;

import com.transitx.entity.TransportStaff;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface TransportStaffRepository extends JpaRepository<TransportStaff, Long> {
    Optional<TransportStaff> findByUserId(Long userId);
    boolean existsByEmployeeIdIgnoreCase(String employeeId);
}
