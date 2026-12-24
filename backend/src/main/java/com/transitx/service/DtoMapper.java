package com.transitx.service;

import com.transitx.dto.EntityDtos.*;
import com.transitx.entity.*;
import com.transitx.repository.*;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.Comparator;
import java.util.List;

@Component
public class DtoMapper {

    private final BusRepository busRepository;
    private final StudentBusAllocationRepository allocationRepository;
    private final FeeRepository feeRepository;
    private final PaymentRepository paymentRepository;

    public DtoMapper(BusRepository busRepository,
                     StudentBusAllocationRepository allocationRepository,
                     FeeRepository feeRepository,
                     PaymentRepository paymentRepository) {
        this.busRepository = busRepository;
        this.allocationRepository = allocationRepository;
        this.feeRepository = feeRepository;
        this.paymentRepository = paymentRepository;
    }

    public RouteStopDto toRouteStopDto(RouteStop s) {
        return new RouteStopDto(s.getId(), s.getStopName(), s.getStopOrder(), s.getPickupTime(), s.getLandmark());
    }

    public RouteDto toRouteDto(Route r) {
        List<RouteStopDto> stops = r.getStops().stream()
                .sorted(Comparator.comparingInt(RouteStop::getStopOrder))
                .map(this::toRouteStopDto)
                .toList();
        long busCount = busRepository.findByRouteId(r.getId()).size();
        long studentCount = allocationRepository.findByRouteIdAndActiveTrue(r.getId()).size();
        return new RouteDto(
                r.getId(), r.getRouteCode(), r.getRouteName(), r.getStartPoint(), r.getEndPoint(),
                r.getDistanceKm(), r.getEstimatedDurationMins(), r.getAnnualFee(), r.isActive(),
                stops, busCount, studentCount
        );
    }

    public DriverDto toDriverDto(Driver d) {
        Bus bus = busRepository.findByDriverId(d.getId()).orElse(null);
        return new DriverDto(
                d.getId(), d.getUser().getId(), d.getUser().getFullName(), d.getUser().getEmail(),
                d.getUser().getPhone(), d.getEmployeeId(), d.getLicenseNumber(), d.getLicenseExpiry(),
                d.getExperienceYears(), d.getAddress(),
                bus != null ? bus.getId() : null,
                bus != null ? bus.getBusNumber() : null,
                d.getUser().isActive()
        );
    }

    public StaffDto toStaffDto(TransportStaff s) {
        List<String> buses = busRepository.findByStaffId(s.getId()).stream()
                .map(Bus::getBusNumber).toList();
        return new StaffDto(
                s.getId(), s.getUser().getId(), s.getUser().getFullName(), s.getUser().getEmail(),
                s.getUser().getPhone(), s.getEmployeeId(), s.getDesignation(), s.getShiftTiming(),
                buses, s.getUser().isActive()
        );
    }

    public BusDto toBusDto(Bus b) {
        int occupied = b.getSeatCapacity() - b.getAvailableSeats();
        return new BusDto(
                b.getId(), b.getBusNumber(), b.getRegistrationNumber(), b.getModel(),
                b.getSeatCapacity(), b.getAvailableSeats(), Math.max(0, occupied), b.getStatus(),
                b.getDriver() != null ? b.getDriver().getId() : null,
                b.getDriver() != null ? b.getDriver().getUser().getFullName() : null,
                b.getDriver() != null ? b.getDriver().getUser().getPhone() : null,
                b.getDriver() != null ? b.getDriver().getLicenseNumber() : null,
                b.getStaff() != null ? b.getStaff().getId() : null,
                b.getStaff() != null ? b.getStaff().getUser().getFullName() : null,
                b.getStaff() != null ? b.getStaff().getUser().getPhone() : null,
                b.getRoute() != null ? b.getRoute().getId() : null,
                b.getRoute() != null ? b.getRoute().getRouteCode() : null,
                b.getRoute() != null ? b.getRoute().getRouteName() : null,
                b.getRoute() != null ? b.getRoute().getStartPoint() : null,
                b.getRoute() != null ? b.getRoute().getEndPoint() : null
        );
    }

    public StudentDto toStudentDto(Student s) {
        StudentBusAllocation alloc = allocationRepository.findByStudentId(s.getId()).orElse(null);
        List<Fee> fees = feeRepository.findByStudentIdOrderByAcademicYearDesc(s.getId());
        Fee latestFee = fees.isEmpty() ? null : fees.get(0);
        return new StudentDto(
                s.getId(), s.getUser().getId(), s.getUser().getFullName(), s.getUser().getEmail(),
                s.getUser().getPhone(), s.getRegisterNumber(), s.getDepartment(), s.getYearOfStudy(),
                s.getAddress(), s.getGuardianPhone(), s.getUser().isActive(),
                alloc != null && alloc.isActive() ? alloc.getBus().getId() : null,
                alloc != null && alloc.isActive() ? alloc.getBus().getBusNumber() : null,
                alloc != null && alloc.isActive() ? alloc.getRoute().getId() : null,
                alloc != null && alloc.isActive() ? alloc.getRoute().getRouteName() : null,
                alloc != null && alloc.isActive() ? alloc.getBoardingStop() : null,
                latestFee != null ? latestFee.getTotalAmount() : BigDecimal.ZERO,
                latestFee != null ? latestFee.getPaidAmount() : BigDecimal.ZERO,
                latestFee != null ? latestFee.getPendingAmount() : BigDecimal.ZERO,
                latestFee != null ? latestFee.getStatus() : null
        );
    }

    public ApplicationDto toApplicationDto(TransportApplication a) {
        return new ApplicationDto(
                a.getId(), a.getStudent().getId(), a.getStudent().getUser().getFullName(),
                a.getStudent().getRegisterNumber(), a.getStudent().getDepartment(),
                a.getRoute().getId(), a.getRoute().getRouteCode(), a.getRoute().getRouteName(),
                a.getPreferredStop(), a.getAcademicYear(), a.getStatus(), a.getRemarks(),
                a.getReviewedBy() != null ? a.getReviewedBy().getFullName() : null,
                a.getAppliedAt(), a.getReviewedAt()
        );
    }

    public PaymentDto toPaymentDto(Payment p) {
        return new PaymentDto(
                p.getId(), p.getFee().getId(), p.getReceiptNumber(),
                p.getFee().getStudent().getId(), p.getFee().getStudent().getUser().getFullName(),
                p.getFee().getStudent().getRegisterNumber(), p.getFee().getAcademicYear(),
                p.getAmount(), p.getPaymentMethod(), p.getTransactionRef(),
                p.isDemoPayment(), p.getNotes(), p.getPaidAt(),
                p.getRecordedBy() != null ? p.getRecordedBy().getFullName() : "System"
        );
    }

    public FeeDto toFeeDto(Fee f) {
        List<PaymentDto> payments = paymentRepository.findByFeeIdOrderByPaidAtDesc(f.getId())
                .stream().map(this::toPaymentDto).toList();
        return new FeeDto(
                f.getId(), f.getStudent().getId(), f.getStudent().getUser().getFullName(),
                f.getStudent().getRegisterNumber(), f.getStudent().getDepartment(),
                f.getAcademicYear(), f.getTotalAmount(), f.getPaidAmount(), f.getPendingAmount(),
                f.getStatus(), f.getDueDate(), f.getUpdatedAt(), payments
        );
    }

    public AttendanceDto toAttendanceDto(Attendance a) {
        return new AttendanceDto(
                a.getId(), a.getStudent().getId(), a.getStudent().getUser().getFullName(),
                a.getStudent().getRegisterNumber(), a.getStudent().getDepartment(),
                a.getBus().getId(), a.getBus().getBusNumber(),
                a.getAttendanceDate(), a.getStatus(), a.getRemarks(),
                a.getMarkedBy() != null ? a.getMarkedBy().getFullName() : "System",
                a.getMarkedAt()
        );
    }

    public TripDto toTripDto(Trip t) {
        return new TripDto(
                t.getId(), t.getBus().getId(), t.getBus().getBusNumber(),
                t.getDriver().getId(), t.getDriver().getUser().getFullName(),
                t.getRoute().getId(), t.getRoute().getRouteName(),
                t.getTripDate(), t.getTripType(), t.getStatus(),
                t.getStartedAt(), t.getCompletedAt(), t.getNotes()
        );
    }
}
