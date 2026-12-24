package com.transitx.controller;

import com.transitx.dto.EntityDtos.*;
import com.transitx.entity.ApplicationStatus;
import com.transitx.entity.FeeStatus;
import com.transitx.service.*;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final DashboardService dashboardService;
    private final TransportService transportService;
    private final FeeService feeService;
    private final AttendanceTripService attendanceTripService;

    public AdminController(DashboardService dashboardService,
                           TransportService transportService,
                           FeeService feeService,
                           AttendanceTripService attendanceTripService) {
        this.dashboardService = dashboardService;
        this.transportService = transportService;
        this.feeService = feeService;
        this.attendanceTripService = attendanceTripService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<AdminDashboardDto> dashboard() {
        return ResponseEntity.ok(dashboardService.getAdminDashboard());
    }

    // ---- Buses ----
    @GetMapping("/buses")
    public ResponseEntity<List<BusDto>> getBuses(@RequestParam(required = false) String search) {
        return ResponseEntity.ok(transportService.getAllBuses(search));
    }

    @PostMapping("/buses")
    public ResponseEntity<BusDto> createBus(@Valid @RequestBody BusRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(transportService.createBus(req));
    }

    @PutMapping("/buses/{id}")
    public ResponseEntity<BusDto> updateBus(@PathVariable Long id, @Valid @RequestBody BusRequest req) {
        return ResponseEntity.ok(transportService.updateBus(id, req));
    }

    @DeleteMapping("/buses/{id}")
    public ResponseEntity<Map<String, String>> deleteBus(@PathVariable Long id) {
        transportService.deleteBus(id);
        return ResponseEntity.ok(Map.of("message", "Bus deleted successfully."));
    }

    // ---- Routes ----
    @GetMapping("/routes")
    public ResponseEntity<List<RouteDto>> getRoutes() {
        return ResponseEntity.ok(transportService.getAllRoutes());
    }

    @GetMapping("/routes/{id}")
    public ResponseEntity<RouteDto> getRoute(@PathVariable Long id) {
        return ResponseEntity.ok(transportService.getRouteById(id));
    }

    @PostMapping("/routes")
    public ResponseEntity<RouteDto> createRoute(@Valid @RequestBody RouteRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(transportService.createRoute(req));
    }

    @PutMapping("/routes/{id}")
    public ResponseEntity<RouteDto> updateRoute(@PathVariable Long id, @Valid @RequestBody RouteRequest req) {
        return ResponseEntity.ok(transportService.updateRoute(id, req));
    }

    @DeleteMapping("/routes/{id}")
    public ResponseEntity<Map<String, String>> deleteRoute(@PathVariable Long id) {
        transportService.deleteRoute(id);
        return ResponseEntity.ok(Map.of("message", "Route deleted successfully."));
    }

    // ---- Drivers ----
    @GetMapping("/drivers")
    public ResponseEntity<List<DriverDto>> getDrivers() {
        return ResponseEntity.ok(transportService.getAllDrivers());
    }

    @PostMapping("/drivers")
    public ResponseEntity<DriverDto> createDriver(@Valid @RequestBody DriverRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(transportService.createDriver(req));
    }

    @PutMapping("/drivers/{id}")
    public ResponseEntity<DriverDto> updateDriver(@PathVariable Long id, @Valid @RequestBody DriverRequest req) {
        return ResponseEntity.ok(transportService.updateDriver(id, req));
    }

    @DeleteMapping("/drivers/{id}")
    public ResponseEntity<Map<String, String>> deleteDriver(@PathVariable Long id) {
        transportService.deleteDriver(id);
        return ResponseEntity.ok(Map.of("message", "Driver deleted successfully."));
    }

    // ---- Staff ----
    @GetMapping("/staff")
    public ResponseEntity<List<StaffDto>> getStaff() {
        return ResponseEntity.ok(transportService.getAllStaff());
    }

    @PostMapping("/staff")
    public ResponseEntity<StaffDto> createStaff(@Valid @RequestBody StaffRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(transportService.createStaff(req));
    }

    @PutMapping("/staff/{id}")
    public ResponseEntity<StaffDto> updateStaff(@PathVariable Long id, @Valid @RequestBody StaffRequest req) {
        return ResponseEntity.ok(transportService.updateStaff(id, req));
    }

    @DeleteMapping("/staff/{id}")
    public ResponseEntity<Map<String, String>> deleteStaff(@PathVariable Long id) {
        transportService.deleteStaff(id);
        return ResponseEntity.ok(Map.of("message", "Transport staff deleted successfully."));
    }

    // ---- Students & Allocations ----
    @GetMapping("/students")
    public ResponseEntity<List<StudentDto>> getStudents(@RequestParam(required = false) String search) {
        return ResponseEntity.ok(transportService.getAllStudents(search));
    }

    @GetMapping("/students/{id}")
    public ResponseEntity<StudentDto> getStudent(@PathVariable Long id) {
        return ResponseEntity.ok(transportService.getStudentById(id));
    }

    @PostMapping("/students")
    public ResponseEntity<StudentDto> createStudent(@Valid @RequestBody StudentRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(transportService.createStudent(req));
    }

    @PutMapping("/students/{id}")
    public ResponseEntity<StudentDto> updateStudent(@PathVariable Long id, @Valid @RequestBody StudentRequest req) {
        return ResponseEntity.ok(transportService.updateStudent(id, req));
    }

    @DeleteMapping("/students/{id}")
    public ResponseEntity<Map<String, String>> deleteStudent(@PathVariable Long id) {
        transportService.deleteStudent(id);
        return ResponseEntity.ok(Map.of("message", "Student deleted successfully."));
    }

    @PostMapping("/allocations")
    public ResponseEntity<StudentDto> allocateStudent(@Valid @RequestBody AllocationRequest req) {
        return ResponseEntity.ok(transportService.allocateStudentToBus(req));
    }

    // ---- Applications ----
    @GetMapping("/applications")
    public ResponseEntity<List<ApplicationDto>> getApplications(@RequestParam(required = false) ApplicationStatus status) {
        return ResponseEntity.ok(transportService.getAllApplications(status));
    }

    @PutMapping("/applications/{id}/review")
    public ResponseEntity<ApplicationDto> reviewApplication(@PathVariable Long id,
                                                            @Valid @RequestBody ApplicationReviewRequest req,
                                                            Authentication auth) {
        return ResponseEntity.ok(transportService.reviewApplication(id, req, auth.getName()));
    }

    // ---- Fees & Payments ----
    @GetMapping("/fees")
    public ResponseEntity<List<FeeDto>> getFees(@RequestParam(required = false) FeeStatus status) {
        return ResponseEntity.ok(feeService.getAllFees(status));
    }

    @PostMapping("/fees")
    public ResponseEntity<FeeDto> setFee(@Valid @RequestBody FeeSetRequest req) {
        return ResponseEntity.ok(feeService.setOrUpdateFee(req));
    }

    @GetMapping("/payments")
    public ResponseEntity<List<PaymentDto>> getPayments() {
        return ResponseEntity.ok(feeService.getAllPayments());
    }

    @PostMapping("/payments")
    public ResponseEntity<PaymentDto> recordPayment(@Valid @RequestBody PaymentRequest req, Authentication auth) {
        return ResponseEntity.status(HttpStatus.CREATED).body(feeService.recordPayment(req, auth.getName(), false));
    }

    // ---- Attendance ----
    @GetMapping("/attendance")
    public ResponseEntity<List<AttendanceDto>> getAttendance(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(required = false) Long busId,
            @RequestParam(required = false) Long studentId) {
        return ResponseEntity.ok(attendanceTripService.getAttendanceFiltered(date, busId, studentId));
    }
}
