package com.transitx.repository;

import com.transitx.entity.Bus;
import com.transitx.entity.BusStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface BusRepository extends JpaRepository<Bus, Long> {
    Optional<Bus> findByBusNumberIgnoreCase(String busNumber);
    boolean existsByBusNumberIgnoreCase(String busNumber);
    boolean existsByRegistrationNumberIgnoreCase(String registrationNumber);
    Optional<Bus> findByDriverId(Long driverId);
    List<Bus> findByStaffId(Long staffId);
    List<Bus> findByRouteId(Long routeId);
    long countByStatus(BusStatus status);
}
