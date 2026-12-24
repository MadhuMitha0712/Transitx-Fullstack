package com.transitx.controller;

import com.transitx.dto.EntityDtos.*;
import com.transitx.service.AttendanceTripService;
import com.transitx.service.DashboardService;
import com.transitx.service.TransportService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/driver")
@PreAuthorize("hasRole('DRIVER')")
public class DriverController {

    private final DashboardService dashboardService;
    private final TransportService transportService;
    private final AttendanceTripService attendanceTripService;

    public DriverController(DashboardService dashboardService,
                            TransportService transportService,
                            AttendanceTripService attendanceTripService) {
        this.dashboardService = dashboardService;
        this.transportService = transportService;
        this.attendanceTripService = attendanceTripService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<DriverDashboardDto> dashboard(Authentication auth) {
        return ResponseEntity.ok(dashboardService.getDriverDashboard(auth.getName()));
    }

    @PutMapping("/profile")
    public ResponseEntity<DriverDto> updateProfile(@Valid @RequestBody DriverProfileUpdateRequest req,
                                                   Authentication auth) {
        return ResponseEntity.ok(transportService.updateDriverProfile(auth.getName(), req));
    }

    @PostMapping("/trips/status")
    public ResponseEntity<TripDto> updateTripStatus(@Valid @RequestBody TripStatusRequest req,
                                                    Authentication auth) {
        return ResponseEntity.ok(attendanceTripService.updateTripStatus(auth.getName(), req));
    }
}
