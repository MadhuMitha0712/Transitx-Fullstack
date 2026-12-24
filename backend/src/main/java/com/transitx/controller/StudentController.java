package com.transitx.controller;

import com.transitx.dto.EntityDtos.*;
import com.transitx.repository.StudentRepository;
import com.transitx.repository.UserRepository;
import com.transitx.service.*;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/student")
@PreAuthorize("hasRole('STUDENT')")
public class StudentController {

    private final TransportService transportService;
    private final DashboardService dashboardService;
    private final FeeService feeService;
    private final AttendanceTripService attendanceTripService;
    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final DtoMapper mapper;

    public StudentController(TransportService transportService,
                             DashboardService dashboardService,
                             FeeService feeService,
                             AttendanceTripService attendanceTripService,
                             UserRepository userRepository,
                             StudentRepository studentRepository,
                             DtoMapper mapper) {
        this.transportService = transportService;
        this.dashboardService = dashboardService;
        this.feeService = feeService;
        this.attendanceTripService = attendanceTripService;
        this.userRepository = userRepository;
        this.studentRepository = studentRepository;
        this.mapper = mapper;
    }

    @GetMapping("/profile")
    public ResponseEntity<StudentDto> getProfile(Authentication auth) {
        var user = userRepository.findByEmailIgnoreCase(auth.getName()).orElseThrow();
        var student = studentRepository.findByUserId(user.getId()).orElseThrow();
        return ResponseEntity.ok(mapper.toStudentDto(student));
    }

    @PutMapping("/profile")
    public ResponseEntity<StudentDto> updateProfile(@Valid @RequestBody StudentProfileUpdateRequest req,
                                                    Authentication auth) {
        return ResponseEntity.ok(transportService.updateStudentProfile(auth.getName(), req));
    }

    @GetMapping("/routes")
    public ResponseEntity<List<RouteDto>> getAvailableRoutes() {
        return ResponseEntity.ok(transportService.getAllRoutes().stream().filter(RouteDto::active).toList());
    }

    @GetMapping("/applications")
    public ResponseEntity<List<ApplicationDto>> getMyApplications(Authentication auth) {
        return ResponseEntity.ok(transportService.getStudentApplications(auth.getName()));
    }

    @PostMapping("/applications")
    public ResponseEntity<ApplicationDto> applyForTransport(@Valid @RequestBody ApplicationCreateRequest req,
                                                            Authentication auth) {
        return ResponseEntity.status(HttpStatus.CREATED).body(transportService.submitApplication(auth.getName(), req));
    }

    @GetMapping("/bus-details")
    public ResponseEntity<StudentBusDetailsDto> getBusDetails(Authentication auth) {
        return ResponseEntity.ok(dashboardService.getStudentBusDetails(auth.getName()));
    }

    @GetMapping("/fees")
    public ResponseEntity<List<FeeDto>> getMyFees(Authentication auth) {
        return ResponseEntity.ok(feeService.getStudentFees(auth.getName()));
    }

    @GetMapping("/payments")
    public ResponseEntity<List<PaymentDto>> getMyPayments(Authentication auth) {
        return ResponseEntity.ok(feeService.getStudentPayments(auth.getName()));
    }

    @PostMapping("/payments/demo")
    public ResponseEntity<PaymentDto> makeDemoPayment(@Valid @RequestBody PaymentRequest req,
                                                      Authentication auth) {
        return ResponseEntity.status(HttpStatus.CREATED).body(feeService.recordPayment(req, auth.getName(), true));
    }

    @GetMapping("/attendance")
    public ResponseEntity<AttendanceSummaryDto> getMyAttendance(Authentication auth) {
        return ResponseEntity.ok(attendanceTripService.getStudentAttendance(auth.getName()));
    }
}
