package com.transitx.repository;

import com.transitx.entity.Trip;
import com.transitx.entity.TripType;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface TripRepository extends JpaRepository<Trip, Long> {
    Optional<Trip> findByBusIdAndTripDateAndTripType(Long busId, LocalDate date, TripType type);
    List<Trip> findByDriverIdOrderByTripDateDesc(Long driverId);
    List<Trip> findByBusIdAndTripDateOrderByTripTypeAsc(Long busId, LocalDate date);
    List<Trip> findByTripDateOrderByBusBusNumberAsc(LocalDate date);
    boolean existsByRouteId(Long routeId);
    boolean existsByBusId(Long busId);
}
