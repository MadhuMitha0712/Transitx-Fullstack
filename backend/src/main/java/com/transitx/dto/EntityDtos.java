package com.transitx.dto;

import com.transitx.entity.*;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public final class EntityDtos {
    private EntityDtos() {}

    // ---- Routes & Stops ----
    public record RouteStopDto(
            Long id,
            @NotBlank String stopName,
            @NotNull @Min(1) Integer stopOrder,
            String pickupTime,
            String landmark
    ) {}

    public record RouteRequest(
            @NotBlank(message = "Route code is required") String routeCode,
            @NotBlank(message = "Route name is required") String routeName,
            @NotBlank(message = "Start point is required") String startPoint,
            @NotBlank(message = "End point is required") String endPoint,
            @NotNull @DecimalMin("0.0") BigDecimal distanceKm,
            @NotNull @Min(1) Integer estimatedDurationMins,
            @NotNull @DecimalMin("0.0") BigDecimal annualFee,
            Boolean active,
            List<RouteStopDto> stops
    ) {}

    public record RouteDto(
            Long id,
            String routeCode,
            String routeName,
            String startPoint,
            String endPoint,
            BigDecimal distanceKm,
            Integer estimatedDurationMins,
            BigDecimal annualFee,
            boolean active,
            List<RouteStopDto> stops,
            long assignedBusCount,
            long studentCount
    ) {}

    // ---- Drivers ----
    public record DriverRequest(
            @NotBlank String fullName,
            @NotBlank @Email String email,
            String password,
            @NotBlank String phone,
            @NotBlank String employeeId,
            @NotBlank String licenseNumber,
            LocalDate licenseExpiry,
            @Min(0) Integer experienceYears,
            String address
    ) {}

    public record DriverDto(
            Long id,
            Long userId,
            String fullName,
            String email,
            String phone,
            String employeeId,
            String licenseNumber,
            LocalDate licenseExpiry,
            Integer experienceYears,
            String address,
            Long assignedBusId,
            String assignedBusNumber,
            boolean active
    ) {}

    // ---- Transport Staff ----
    public record StaffRequest(
            @NotBlank String fullName,
            @NotBlank @Email String email,
            String password,
            @NotBlank String phone,
            @NotBlank String employeeId,
            String designation,
            String shiftTiming,
            Long assignedBusId
    ) {}

    public record StaffDto(
            Long id,
            Long userId,
            String fullName,
            String email,
            String phone,
            String employeeId,
            String designation,
            String shiftTiming,
            List<String> assignedBuses,
            boolean active
    ) {}

    // ---- Buses ----
    public record BusRequest(
            @NotBlank(message = "Bus number is required") String busNumber,
            @NotBlank(message = "Registration number is required") String registrationNumber,
            String model,
            @NotNull @Min(1) Integer seatCapacity,
            BusStatus status,
            Long driverId,
            Long staffId,
            Long routeId
    ) {}

    public record BusDto(
            Long id,
            String busNumber,
            String registrationNumber,
            String model,
            Integer seatCapacity,
            Integer availableSeats,
            Integer occupiedSeats,
            BusStatus status,
            Long driverId,
            String driverName,
            String driverPhone,
            String driverLicense,
            Long staffId,
            String staffName,
            String staffPhone,
            Long routeId,
            String routeCode,
            String routeName,
            String startPoint,
            String endPoint
    ) {}

    // ---- Students ----
    public record StudentRequest(
            @NotBlank String fullName,
            @NotBlank @Email String email,
            String password,
            @NotBlank String phone,
            @NotBlank String registerNumber,
            @NotBlank String department,
            @NotNull @Min(1) @Max(6) Integer yearOfStudy,
            String address,
            String guardianPhone
    ) {}

    public record StudentProfileUpdateRequest(
            @NotBlank String fullName,
            @NotBlank String phone,
            @NotBlank String department,
            @NotNull @Min(1) @Max(6) Integer yearOfStudy,
            String address,
            String guardianPhone
    ) {}

    public record DriverProfileUpdateRequest(
            @NotBlank String fullName,
            @NotBlank String phone,
            String address
    ) {}

    public record StaffProfileUpdateRequest(
            @NotBlank String fullName,
            @NotBlank String phone,
            String shiftTiming
    ) {}

    public record AllocationRequest(
            @NotNull Long studentId,
            @NotNull Long busId,
            Long routeId,
            String boardingStop,
            String academicYear
    ) {}

    public record StudentDto(
            Long id,
            Long userId,
            String fullName,
            String email,
            String phone,
            String registerNumber,
            String department,
            Integer yearOfStudy,
            String address,
            String guardianPhone,
            boolean active,
            Long busId,
            String busNumber,
            Long routeId,
            String routeName,
            String boardingStop,
            BigDecimal feeTotal,
            BigDecimal feePaid,
            BigDecimal feePending,
            FeeStatus feeStatus
    ) {}

    // ---- Applications ----
    public record ApplicationCreateRequest(
            @NotNull(message = "Please select a route") Long routeId,
            @NotBlank(message = "Preferred stop is required") String preferredStop,
            String academicYear
    ) {}

    public record ApplicationReviewRequest(
            @NotNull ApplicationStatus status,
            String remarks,
            Long busId,
            String boardingStop
    ) {}

    public record ApplicationDto(
            Long id,
            Long studentId,
            String studentName,
            String registerNumber,
            String department,
            Long routeId,
            String routeCode,
            String routeName,
            String preferredStop,
            String academicYear,
            ApplicationStatus status,
            String remarks,
            String reviewedByName,
            LocalDateTime appliedAt,
            LocalDateTime reviewedAt
    ) {}

    // ---- Fees & Payments ----
    public record FeeSetRequest(
            @NotNull Long studentId,
            @NotBlank String academicYear,
            @NotNull @DecimalMin("0.0") BigDecimal totalAmount,
            LocalDate dueDate
    ) {}

    public record PaymentRequest(
            @NotNull Long feeId,
            @NotNull @DecimalMin("0.01") BigDecimal amount,
            @NotNull PaymentMethod paymentMethod,
            String notes
    ) {}

    public record PaymentDto(
            Long id,
            Long feeId,
            String receiptNumber,
            Long studentId,
            String studentName,
            String registerNumber,
            String academicYear,
            BigDecimal amount,
            PaymentMethod paymentMethod,
            String transactionRef,
            boolean demoPayment,
            String notes,
            LocalDateTime paidAt,
            String recordedByName
    ) {}

    public record FeeDto(
            Long id,
            Long studentId,
            String studentName,
            String registerNumber,
            String department,
            String academicYear,
            BigDecimal totalAmount,
            BigDecimal paidAmount,
            BigDecimal pendingAmount,
            FeeStatus status,
            LocalDate dueDate,
            LocalDateTime updatedAt,
            List<PaymentDto> payments
    ) {}

    // ---- Attendance ----
    public record AttendanceItemRequest(
            @NotNull Long studentId,
            @NotNull AttendanceStatus status,
            String remarks
    ) {}

    public record MarkAttendanceRequest(
            @NotNull Long busId,
            @NotNull LocalDate attendanceDate,
            @NotEmpty List<AttendanceItemRequest> records
    ) {}

    public record AttendanceDto(
            Long id,
            Long studentId,
            String studentName,
            String registerNumber,
            String department,
            Long busId,
            String busNumber,
            LocalDate attendanceDate,
            AttendanceStatus status,
            String remarks,
            String markedByName,
            LocalDateTime markedAt
    ) {}

    public record AttendanceSummaryDto(
            long totalDays,
            long presentDays,
            long absentDays,
            double percentage,
            List<AttendanceDto> history
    ) {}

    // ---- Trips ----
    public record TripStatusRequest(
            @NotNull TripType tripType,
            @NotNull TripStatus status,
            String notes
    ) {}

    public record TripDto(
            Long id,
            Long busId,
            String busNumber,
            Long driverId,
            String driverName,
            Long routeId,
            String routeName,
            LocalDate tripDate,
            TripType tripType,
            TripStatus status,
            LocalDateTime startedAt,
            LocalDateTime completedAt,
            String notes
    ) {}

    // ---- Dashboard & Reports ----
    public record ChartPoint(String label, BigDecimal value, Long count, String color) {}

    public record AdminDashboardDto(
            long totalBuses,
            long activeBuses,
            long totalStudents,
            long allocatedStudents,
            long totalDrivers,
            long totalStaff,
            long totalRoutes,
            long pendingApplications,
            BigDecimal totalFees,
            BigDecimal totalFeeCollection,
            BigDecimal pendingFees,
            double todayAttendancePercentage,
            long todayPresentCount,
            long todayAbsentCount,
            List<ChartPoint> busUtilization,
            List<ChartPoint> feeBreakdown,
            List<ChartPoint> applicationBreakdown,
            List<ApplicationDto> recentApplications,
            List<PaymentDto> recentPayments
    ) {}

    public record StudentBusDetailsDto(
            boolean allocated,
            BusDto bus,
            RouteDto route,
            String boardingStop,
            String academicYear,
            TripDto morningTrip,
            TripDto eveningTrip
    ) {}

    public record DriverDashboardDto(
            DriverDto profile,
            BusDto bus,
            RouteDto route,
            List<StudentDto> assignedStudents,
            TripDto morningTrip,
            TripDto eveningTrip,
            List<TripDto> recentTrips
    ) {}

    public record StaffDashboardDto(
            StaffDto profile,
            List<BusDto> assignedBuses,
            long totalAssignedStudents,
            long markedTodayCount,
            long presentTodayCount,
            long absentTodayCount
    ) {}
}
