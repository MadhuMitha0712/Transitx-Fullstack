package com.transitx.service;

import com.transitx.dto.EntityDtos.*;
import com.transitx.entity.*;
import com.transitx.exception.ResourceNotFoundException;
import com.transitx.repository.*;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
public class DashboardService {

    private final BusRepository busRepository;
    private final StudentRepository studentRepository;
    private final DriverRepository driverRepository;
    private final TransportStaffRepository staffRepository;
    private final RouteRepository routeRepository;
    private final TransportApplicationRepository applicationRepository;
    private final StudentBusAllocationRepository allocationRepository;
    private final FeeRepository feeRepository;
    private final PaymentRepository paymentRepository;
    private final AttendanceRepository attendanceRepository;
    private final TripRepository tripRepository;
    private final UserRepository userRepository;
    private final DtoMapper mapper;

    public DashboardService(BusRepository busRepository,
                            StudentRepository studentRepository,
                            DriverRepository driverRepository,
                            TransportStaffRepository staffRepository,
                            RouteRepository routeRepository,
                            TransportApplicationRepository applicationRepository,
                            StudentBusAllocationRepository allocationRepository,
                            FeeRepository feeRepository,
                            PaymentRepository paymentRepository,
                            AttendanceRepository attendanceRepository,
                            TripRepository tripRepository,
                            UserRepository userRepository,
                            DtoMapper mapper) {
        this.busRepository = busRepository;
        this.studentRepository = studentRepository;
        this.driverRepository = driverRepository;
        this.staffRepository = staffRepository;
        this.routeRepository = routeRepository;
        this.applicationRepository = applicationRepository;
        this.allocationRepository = allocationRepository;
        this.feeRepository = feeRepository;
        this.paymentRepository = paymentRepository;
        this.attendanceRepository = attendanceRepository;
        this.tripRepository = tripRepository;
        this.userRepository = userRepository;
        this.mapper = mapper;
    }

    public AdminDashboardDto getAdminDashboard() {
        long totalBuses = busRepository.count();
        long activeBuses = busRepository.countByStatus(BusStatus.ACTIVE);
        long totalStudents = studentRepository.count();
        long allocatedStudents = allocationRepository.findAll().stream().filter(StudentBusAllocation::isActive).count();
        long totalDrivers = driverRepository.count();
        long totalStaff = staffRepository.count();
        long totalRoutes = routeRepository.count();
        long pendingApps = applicationRepository.countByStatus(ApplicationStatus.PENDING);
        long approvedApps = applicationRepository.countByStatus(ApplicationStatus.APPROVED);
        long rejectedApps = applicationRepository.countByStatus(ApplicationStatus.REJECTED);

        BigDecimal totalFees = feeRepository.sumTotalAmount();
        BigDecimal collected = feeRepository.sumPaidAmount();
        BigDecimal pending = feeRepository.sumPendingAmount();

        LocalDate today = LocalDate.now();
        long presentToday = attendanceRepository.countByAttendanceDateAndStatus(today, AttendanceStatus.PRESENT);
        long absentToday = attendanceRepository.countByAttendanceDateAndStatus(today, AttendanceStatus.ABSENT);
        long totalAttToday = presentToday + absentToday;
        double attPct = totalAttToday > 0 ? Math.round((presentToday * 1000.0) / totalAttToday) / 10.0 : 0.0;

        List<ChartPoint> busUtil = busRepository.findAll().stream().map(b -> {
            long occ = b.getSeatCapacity() - b.getAvailableSeats();
            long pct = b.getSeatCapacity() > 0 ? Math.round((occ * 100.0) / b.getSeatCapacity()) : 0;
            return new ChartPoint(b.getBusNumber(), BigDecimal.valueOf(pct), occ, "#1D4ED8");
        }).toList();

        List<ChartPoint> feeBreakdown = List.of(
                new ChartPoint("Collected", collected, null, "#10B981"),
                new ChartPoint("Pending", pending, null, "#F59E0B")
        );

        List<ChartPoint> appBreakdown = List.of(
                new ChartPoint("Pending", BigDecimal.valueOf(pendingApps), pendingApps, "#F59E0B"),
                new ChartPoint("Approved", BigDecimal.valueOf(approvedApps), approvedApps, "#10B981"),
                new ChartPoint("Rejected", BigDecimal.valueOf(rejectedApps), rejectedApps, "#EF4444")
        );

        List<ApplicationDto> recentApps = applicationRepository.findAllByOrderByAppliedAtDesc()
                .stream().limit(5).map(mapper::toApplicationDto).toList();
        List<PaymentDto> recentPayments = paymentRepository.findAllByOrderByPaidAtDesc()
                .stream().limit(5).map(mapper::toPaymentDto).toList();

        return new AdminDashboardDto(
                totalBuses, activeBuses, totalStudents, allocatedStudents, totalDrivers, totalStaff,
                totalRoutes, pendingApps, totalFees, collected, pending,
                attPct, presentToday, absentToday, busUtil, feeBreakdown, appBreakdown,
                recentApps, recentPayments
        );
    }

    public StudentBusDetailsDto getStudentBusDetails(String userEmail) {
        User user = userRepository.findByEmailIgnoreCase(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        Student student = studentRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found."));
        StudentBusAllocation alloc = allocationRepository.findByStudentId(student.getId()).orElse(null);
        if (alloc == null || !alloc.isActive()) {
            return new StudentBusDetailsDto(false, null, null, null, null, null, null);
        }
        LocalDate today = LocalDate.now();
        TripDto morning = tripRepository.findByBusIdAndTripDateAndTripType(alloc.getBus().getId(), today, TripType.MORNING)
                .map(mapper::toTripDto).orElse(null);
        TripDto evening = tripRepository.findByBusIdAndTripDateAndTripType(alloc.getBus().getId(), today, TripType.EVENING)
                .map(mapper::toTripDto).orElse(null);
        return new StudentBusDetailsDto(
                true, mapper.toBusDto(alloc.getBus()), mapper.toRouteDto(alloc.getRoute()),
                alloc.getBoardingStop(), alloc.getAcademicYear(), morning, evening
        );
    }

    public DriverDashboardDto getDriverDashboard(String userEmail) {
        User user = userRepository.findByEmailIgnoreCase(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        Driver driver = driverRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Driver profile not found."));
        Bus bus = busRepository.findByDriverId(driver.getId()).orElse(null);
        BusDto busDto = bus != null ? mapper.toBusDto(bus) : null;
        RouteDto routeDto = (bus != null && bus.getRoute() != null) ? mapper.toRouteDto(bus.getRoute()) : null;
        List<StudentDto> students = bus != null
                ? allocationRepository.findByBusIdAndActiveTrue(bus.getId()).stream().map(a -> mapper.toStudentDto(a.getStudent())).toList()
                : List.of();
        LocalDate today = LocalDate.now();
        TripDto morning = bus != null
                ? tripRepository.findByBusIdAndTripDateAndTripType(bus.getId(), today, TripType.MORNING).map(mapper::toTripDto).orElse(null)
                : null;
        TripDto evening = bus != null
                ? tripRepository.findByBusIdAndTripDateAndTripType(bus.getId(), today, TripType.EVENING).map(mapper::toTripDto).orElse(null)
                : null;
        List<TripDto> recent = tripRepository.findByDriverIdOrderByTripDateDesc(driver.getId())
                .stream().limit(10).map(mapper::toTripDto).toList();
        return new DriverDashboardDto(mapper.toDriverDto(driver), busDto, routeDto, students, morning, evening, recent);
    }

    public StaffDashboardDto getStaffDashboard(String userEmail) {
        User user = userRepository.findByEmailIgnoreCase(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        TransportStaff staff = staffRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Staff profile not found."));
        List<Bus> buses = busRepository.findByStaffId(staff.getId());
        long totalStudents = 0, markedToday = 0, presentToday = 0, absentToday = 0;
        LocalDate today = LocalDate.now();
        for (Bus b : buses) {
            totalStudents += allocationRepository.countByBusIdAndActiveTrue(b.getId());
            List<Attendance> todayAtt = attendanceRepository.findByBusIdAndAttendanceDateOrderByStudentRegisterNumberAsc(b.getId(), today);
            markedToday += todayAtt.size();
            presentToday += todayAtt.stream().filter(a -> a.getStatus() == AttendanceStatus.PRESENT).count();
            absentToday += todayAtt.stream().filter(a -> a.getStatus() == AttendanceStatus.ABSENT).count();
        }
        return new StaffDashboardDto(
                mapper.toStaffDto(staff),
                buses.stream().map(mapper::toBusDto).toList(),
                totalStudents, markedToday, presentToday, absentToday
        );
    }
}
