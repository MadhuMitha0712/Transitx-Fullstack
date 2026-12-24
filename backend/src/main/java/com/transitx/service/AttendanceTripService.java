package com.transitx.service;

import com.transitx.dto.EntityDtos.*;
import com.transitx.entity.*;
import com.transitx.exception.BadRequestException;
import com.transitx.exception.DuplicateResourceException;
import com.transitx.exception.ResourceNotFoundException;
import com.transitx.repository.*;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class AttendanceTripService {

    private final AttendanceRepository attendanceRepository;
    private final TripRepository tripRepository;
    private final StudentRepository studentRepository;
    private final DriverRepository driverRepository;
    private final TransportStaffRepository staffRepository;
    private final BusRepository busRepository;
    private final StudentBusAllocationRepository allocationRepository;
    private final UserRepository userRepository;
    private final DtoMapper mapper;

    public AttendanceTripService(AttendanceRepository attendanceRepository,
                                 TripRepository tripRepository,
                                 StudentRepository studentRepository,
                                 DriverRepository driverRepository,
                                 TransportStaffRepository staffRepository,
                                 BusRepository busRepository,
                                 StudentBusAllocationRepository allocationRepository,
                                 UserRepository userRepository,
                                 DtoMapper mapper) {
        this.attendanceRepository = attendanceRepository;
        this.tripRepository = tripRepository;
        this.studentRepository = studentRepository;
        this.driverRepository = driverRepository;
        this.staffRepository = staffRepository;
        this.busRepository = busRepository;
        this.allocationRepository = allocationRepository;
        this.userRepository = userRepository;
        this.mapper = mapper;
    }

    // ==================== ATTENDANCE (ADMIN) ====================
    public List<AttendanceDto> getAttendanceFiltered(LocalDate date, Long busId, Long studentId) {
        List<Attendance> list;
        if (studentId != null) {
            list = attendanceRepository.findByStudentIdOrderByAttendanceDateDesc(studentId);
            if (date != null) list = list.stream().filter(a -> a.getAttendanceDate().equals(date)).toList();
            if (busId != null) list = list.stream().filter(a -> a.getBus().getId().equals(busId)).toList();
        } else if (busId != null && date != null) {
            list = attendanceRepository.findByBusIdAndAttendanceDateOrderByStudentRegisterNumberAsc(busId, date);
        } else if (busId != null) {
            list = attendanceRepository.findByBusIdOrderByAttendanceDateDesc(busId);
        } else if (date != null) {
            list = attendanceRepository.findByAttendanceDateOrderByBusBusNumberAsc(date);
        } else {
            list = attendanceRepository.findAllByOrderByAttendanceDateDesc();
        }
        return list.stream().map(mapper::toAttendanceDto).toList();
    }

    // ==================== ATTENDANCE (STUDENT READ-ONLY) ====================
    public AttendanceSummaryDto getStudentAttendance(String userEmail) {
        User user = userRepository.findByEmailIgnoreCase(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        Student student = studentRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found."));
        List<AttendanceDto> history = attendanceRepository.findByStudentIdOrderByAttendanceDateDesc(student.getId())
                .stream().map(mapper::toAttendanceDto).toList();
        long total = history.size();
        long present = history.stream().filter(a -> a.status() == AttendanceStatus.PRESENT).count();
        long absent = total - present;
        double pct = total > 0 ? Math.round((present * 1000.0) / total) / 10.0 : 0.0;
        return new AttendanceSummaryDto(total, present, absent, pct, history);
    }

    // ==================== ATTENDANCE (TRANSPORT STAFF ONLY) ====================
    @Transactional
    public List<AttendanceDto> markAttendance(String staffEmail, MarkAttendanceRequest req) {
        User staffUser = userRepository.findByEmailIgnoreCase(staffEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        TransportStaff staff = staffRepository.findByUserId(staffUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Transport staff profile not found."));
        Bus bus = busRepository.findById(req.busId())
                .orElseThrow(() -> new ResourceNotFoundException("Bus not found."));

        // Enforce that staff can only mark attendance for their assigned bus
        if (bus.getStaff() == null || !bus.getStaff().getId().equals(staff.getId())) {
            throw new AccessDeniedException("You are not assigned to bus " + bus.getBusNumber() + ".");
        }

        List<AttendanceDto> saved = new ArrayList<>();
        for (AttendanceItemRequest item : req.records()) {
            Student student = studentRepository.findById(item.studentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Student not found: " + item.studentId()));

            if (attendanceRepository.existsByStudentIdAndAttendanceDate(student.getId(), req.attendanceDate())) {
                throw new DuplicateResourceException(
                        "Attendance already marked for " + student.getUser().getFullName() +
                        " (" + student.getRegisterNumber() + ") on " + req.attendanceDate() + "."
                );
            }

            Attendance att = new Attendance();
            att.setStudent(student);
            att.setBus(bus);
            att.setAttendanceDate(req.attendanceDate());
            att.setStatus(item.status());
            att.setRemarks(item.remarks());
            att.setMarkedBy(staffUser);
            saved.add(mapper.toAttendanceDto(attendanceRepository.save(att)));
        }
        return saved;
    }

    public List<StudentDto> getStaffBusStudents(String staffEmail, Long busId) {
        User staffUser = userRepository.findByEmailIgnoreCase(staffEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        TransportStaff staff = staffRepository.findByUserId(staffUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Staff profile not found."));
        Bus bus = busRepository.findById(busId)
                .orElseThrow(() -> new ResourceNotFoundException("Bus not found."));
        if (bus.getStaff() == null || !bus.getStaff().getId().equals(staff.getId())) {
            throw new AccessDeniedException("You are not assigned to this bus.");
        }
        return allocationRepository.findByBusIdAndActiveTrue(bus.getId())
                .stream().map(a -> mapper.toStudentDto(a.getStudent())).toList();
    }

    public List<AttendanceDto> getStaffAttendanceHistory(String staffEmail, Long busId, LocalDate date) {
        User staffUser = userRepository.findByEmailIgnoreCase(staffEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        TransportStaff staff = staffRepository.findByUserId(staffUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Staff profile not found."));
        List<Long> allowedBusIds = busRepository.findByStaffId(staff.getId()).stream().map(Bus::getId).toList();
        if (busId != null && !allowedBusIds.contains(busId)) {
            throw new AccessDeniedException("You are not assigned to this bus.");
        }
        List<Long> targets = busId != null ? List.of(busId) : allowedBusIds;
        List<Attendance> result = new ArrayList<>();
        for (Long bId : targets) {
            if (date != null) {
                result.addAll(attendanceRepository.findByBusIdAndAttendanceDateOrderByStudentRegisterNumberAsc(bId, date));
            } else {
                result.addAll(attendanceRepository.findByBusIdOrderByAttendanceDateDesc(bId));
            }
        }
        return result.stream().map(mapper::toAttendanceDto).toList();
    }

    // ==================== TRIPS (DRIVER) ====================
    @Transactional
    public TripDto updateTripStatus(String driverEmail, TripStatusRequest req) {
        User driverUser = userRepository.findByEmailIgnoreCase(driverEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        Driver driver = driverRepository.findByUserId(driverUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Driver profile not found."));
        Bus bus = busRepository.findByDriverId(driver.getId())
                .orElseThrow(() -> new BadRequestException("No bus is currently assigned to you."));
        if (bus.getRoute() == null) {
            throw new BadRequestException("No route is assigned to bus " + bus.getBusNumber() + ".");
        }

        LocalDate today = LocalDate.now();
        Trip trip = tripRepository.findByBusIdAndTripDateAndTripType(bus.getId(), today, req.tripType())
                .orElseGet(() -> {
                    Trip t = new Trip();
                    t.setBus(bus);
                    t.setDriver(driver);
                    t.setRoute(bus.getRoute());
                    t.setTripDate(today);
                    t.setTripType(req.tripType());
                    return t;
                });

        trip.setStatus(req.status());
        trip.setNotes(req.notes());
        if (req.status() == TripStatus.IN_PROGRESS && trip.getStartedAt() == null) {
            trip.setStartedAt(LocalDateTime.now());
        } else if (req.status() == TripStatus.COMPLETED) {
            if (trip.getStartedAt() == null) trip.setStartedAt(LocalDateTime.now());
            trip.setCompletedAt(LocalDateTime.now());
        } else if (req.status() == TripStatus.NOT_STARTED) {
            trip.setStartedAt(null);
            trip.setCompletedAt(null);
        }
        return mapper.toTripDto(tripRepository.save(trip));
    }
}
