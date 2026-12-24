package com.transitx.controller;

import com.transitx.dto.EntityDtos.*;
import com.transitx.service.AttendanceTripService;
import com.transitx.service.DashboardService;
import com.transitx.service.TransportService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/staff")
@PreAuthorize("hasRole('STAFF')")
public class StaffController {

    private final DashboardService dashboardService;
    private final TransportService transportService;
    private final AttendanceTripService attendanceTripService;

    public StaffController(DashboardService dashboardService,
                           TransportService transportService,
                           AttendanceTripService attendanceTripService) {
        this.dashboardService = dashboardService;
        this.transportService = transportService;
        this.attendanceTripService = attendanceTripService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<StaffDashboardDto> dashboard(Authentication auth) {
        return ResponseEntity.ok(dashboardService.getStaffDashboard(auth.getName()));
    }

    @PutMapping("/profile")
    public ResponseEntity<StaffDto> updateProfile(@Valid @RequestBody StaffProfileUpdateRequest req,
                                                  Authentication auth) {
        return ResponseEntity.ok(transportService.updateStaffProfile(auth.getName(), req));
    }

    @GetMapping("/buses/{busId}/students")
    public ResponseEntity<List<StudentDto>> getBusStudents(@PathVariable Long busId, Authentication auth) {
        return ResponseEntity.ok(attendanceTripService.getStaffBusStudents(auth.getName(), busId));
    }

    @PostMapping("/attendance")
    public ResponseEntity<List<AttendanceDto>> markAttendance(@Valid @RequestBody MarkAttendanceRequest req,
                                                              Authentication auth) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(attendanceTripService.markAttendance(auth.getName(), req));
    }

    @GetMapping("/attendance/history")
    public ResponseEntity<List<AttendanceDto>> history(
            @RequestParam(required = false) Long busId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            Authentication auth) {
        return ResponseEntity.ok(attendanceTripService.getStaffAttendanceHistory(auth.getName(), busId, date));
    }
}
