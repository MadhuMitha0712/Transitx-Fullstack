package com.transitx.repository;

import com.transitx.entity.Route;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface RouteRepository extends JpaRepository<Route, Long> {
    Optional<Route> findByRouteCodeIgnoreCase(String routeCode);
    boolean existsByRouteCodeIgnoreCase(String routeCode);
}
