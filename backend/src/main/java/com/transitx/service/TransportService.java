package com.transitx.service;

import com.transitx.dto.EntityDtos.*;
import com.transitx.entity.*;
import com.transitx.exception.BadRequestException;
import com.transitx.exception.DuplicateResourceException;
import com.transitx.exception.ResourceNotFoundException;
import com.transitx.repository.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class TransportService {

    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final DriverRepository driverRepository;
    private final TransportStaffRepository staffRepository;
    private final RouteRepository routeRepository;
    private final BusRepository busRepository;
    private final TransportApplicationRepository applicationRepository;
    private final StudentBusAllocationRepository allocationRepository;
    private final FeeRepository feeRepository;
    private final AttendanceRepository attendanceRepository;
    private final TripRepository tripRepository;
    private final PasswordEncoder passwordEncoder;
    private final DtoMapper mapper;

    public TransportService(UserRepository userRepository,
                            StudentRepository studentRepository,
                            DriverRepository driverRepository,
                            TransportStaffRepository staffRepository,
                            RouteRepository routeRepository,
                            BusRepository busRepository,
                            TransportApplicationRepository applicationRepository,
                            StudentBusAllocationRepository allocationRepository,
                            FeeRepository feeRepository,
                            AttendanceRepository attendanceRepository,
                            TripRepository tripRepository,
                            PasswordEncoder passwordEncoder,
                            DtoMapper mapper) {
        this.userRepository = userRepository;
        this.studentRepository = studentRepository;
        this.driverRepository = driverRepository;
        this.staffRepository = staffRepository;
        this.routeRepository = routeRepository;
        this.busRepository = busRepository;
        this.applicationRepository = applicationRepository;
        this.allocationRepository = allocationRepository;
        this.feeRepository = feeRepository;
        this.attendanceRepository = attendanceRepository;
        this.tripRepository = tripRepository;
        this.passwordEncoder = passwordEncoder;
        this.mapper = mapper;
    }

    // ==================== ROUTES ====================
    public List<RouteDto> getAllRoutes() {
        return routeRepository.findAll().stream().map(mapper::toRouteDto).toList();
    }

    public RouteDto getRouteById(Long id) {
        return mapper.toRouteDto(routeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Route not found.")));
    }

    @Transactional
    public RouteDto createRoute(RouteRequest req) {
        String code = req.routeCode().trim().toUpperCase();
        if (routeRepository.existsByRouteCodeIgnoreCase(code)) {
            throw new DuplicateResourceException("Route code " + code + " already exists.");
        }
        Route route = new Route();
        applyRouteFields(route, req, code);
        route = routeRepository.save(route);
        return mapper.toRouteDto(route);
    }

    @Transactional
    public RouteDto updateRoute(Long id, RouteRequest req) {
        Route route = routeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Route not found."));
        String code = req.routeCode().trim().toUpperCase();
        if (!route.getRouteCode().equalsIgnoreCase(code) && routeRepository.existsByRouteCodeIgnoreCase(code)) {
            throw new DuplicateResourceException("Route code " + code + " already exists.");
        }
        applyRouteFields(route, req, code);
        return mapper.toRouteDto(routeRepository.save(route));
    }

    @Transactional
    public void deleteRoute(Long id) {
        Route route = routeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Route not found."));
        if (!allocationRepository.findByRouteIdAndActiveTrue(id).isEmpty()) {
            throw new BadRequestException("Cannot delete a route with active student allocations. Reassign students first.");
        }
        if (applicationRepository.existsByRouteId(id)) {
            throw new BadRequestException("Cannot delete a route referenced by student transport applications. Mark it inactive instead.");
        }
        if (tripRepository.existsByRouteId(id)) {
            throw new BadRequestException("Cannot delete a route referenced by trip history. Mark it inactive instead.");
        }
        busRepository.findByRouteId(id).forEach(b -> {
            b.setRoute(null);
            busRepository.save(b);
        });
        routeRepository.delete(route);
    }

    private void applyRouteFields(Route route, RouteRequest req, String code) {
        route.setRouteCode(code);
        route.setRouteName(req.routeName().trim());
        route.setStartPoint(req.startPoint().trim());
        route.setEndPoint(req.endPoint().trim());
        route.setDistanceKm(req.distanceKm());
        route.setEstimatedDurationMins(req.estimatedDurationMins());
        route.setAnnualFee(req.annualFee());
        route.setActive(req.active() == null || req.active());

        // Flush orphan stop deletions before inserting replacements to avoid uq_route_stop_order violations
        if (route.getId() != null && !route.getStops().isEmpty()) {
            route.getStops().clear();
            routeRepository.saveAndFlush(route);
        } else {
            route.getStops().clear();
        }
        if (req.stops() != null) {
            int idx = 1;
            for (RouteStopDto s : req.stops()) {
                if (s.stopName() != null && !s.stopName().isBlank()) {
                    route.getStops().add(new RouteStop(
                            route, s.stopName().trim(), idx++,
                            s.pickupTime() != null ? s.pickupTime().trim() : "",
                            s.landmark() != null ? s.landmark().trim() : ""
                    ));
                }
            }
        }
    }

    // ==================== DRIVERS ====================
    public List<DriverDto> getAllDrivers() {
        return driverRepository.findAll().stream().map(mapper::toDriverDto).toList();
    }

    @Transactional
    public DriverDto createDriver(DriverRequest req) {
        String email = req.email().trim().toLowerCase();
        String empId = req.employeeId().trim().toUpperCase();
        String license = req.licenseNumber().trim().toUpperCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new DuplicateResourceException("Email already registered.");
        }
        if (driverRepository.existsByEmployeeIdIgnoreCase(empId)) {
            throw new DuplicateResourceException("Driver employee ID already exists.");
        }
        if (driverRepository.existsByLicenseNumberIgnoreCase(license)) {
            throw new DuplicateResourceException("License number already exists.");
        }
        String rawPwd = (req.password() != null && !req.password().isBlank()) ? req.password() : "Driver@123";
        User user = userRepository.save(new User(email, passwordEncoder.encode(rawPwd), req.fullName().trim(), req.phone().trim(), Role.DRIVER));
        Driver driver = driverRepository.save(new Driver(user, empId, license, req.licenseExpiry(), req.experienceYears(), req.address()));
        return mapper.toDriverDto(driver);
    }

    @Transactional
    public DriverDto updateDriver(Long id, DriverRequest req) {
        Driver driver = driverRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Driver not found."));
        User user = driver.getUser();
        String email = req.email().trim().toLowerCase();
        if (!user.getEmail().equalsIgnoreCase(email) && userRepository.existsByEmailIgnoreCase(email)) {
            throw new DuplicateResourceException("Email already in use.");
        }
        String license = req.licenseNumber().trim().toUpperCase();
        if (!driver.getLicenseNumber().equalsIgnoreCase(license) && driverRepository.existsByLicenseNumberIgnoreCase(license)) {
            throw new DuplicateResourceException("License number already exists.");
        }
        user.setEmail(email);
        user.setFullName(req.fullName().trim());
        user.setPhone(req.phone().trim());
        if (req.password() != null && !req.password().isBlank()) {
            user.setPasswordHash(passwordEncoder.encode(req.password()));
        }
        userRepository.save(user);
        driver.setEmployeeId(req.employeeId().trim().toUpperCase());
        driver.setLicenseNumber(license);
        driver.setLicenseExpiry(req.licenseExpiry());
        driver.setExperienceYears(req.experienceYears() != null ? req.experienceYears() : 0);
        driver.setAddress(req.address());
        return mapper.toDriverDto(driverRepository.save(driver));
    }

    @Transactional
    public void deleteDriver(Long id) {
        Driver driver = driverRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Driver not found."));
        busRepository.findByDriverId(id).ifPresent(b -> {
            b.setDriver(null);
            busRepository.save(b);
        });
        Long userId = driver.getUser().getId();
        driverRepository.delete(driver);
        userRepository.deleteById(userId);
    }

    // ==================== STAFF ====================
    public List<StaffDto> getAllStaff() {
        return staffRepository.findAll().stream().map(mapper::toStaffDto).toList();
    }

    @Transactional
    public StaffDto createStaff(StaffRequest req) {
        String email = req.email().trim().toLowerCase();
        String empId = req.employeeId().trim().toUpperCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new DuplicateResourceException("Email already registered.");
        }
        if (staffRepository.existsByEmployeeIdIgnoreCase(empId)) {
            throw new DuplicateResourceException("Staff employee ID already exists.");
        }
        String rawPwd = (req.password() != null && !req.password().isBlank()) ? req.password() : "Staff@123";
        User user = userRepository.save(new User(email, passwordEncoder.encode(rawPwd), req.fullName().trim(), req.phone().trim(), Role.STAFF));
        TransportStaff staff = staffRepository.save(new TransportStaff(user, empId, req.designation(), req.shiftTiming()));
        if (req.assignedBusId() != null) {
            Bus bus = busRepository.findById(req.assignedBusId())
                    .orElseThrow(() -> new ResourceNotFoundException("Bus not found."));
            bus.setStaff(staff);
            busRepository.save(bus);
        }
        return mapper.toStaffDto(staff);
    }

    @Transactional
    public StaffDto updateStaff(Long id, StaffRequest req) {
        TransportStaff staff = staffRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Staff member not found."));
        User user = staff.getUser();
        String email = req.email().trim().toLowerCase();
        if (!user.getEmail().equalsIgnoreCase(email) && userRepository.existsByEmailIgnoreCase(email)) {
            throw new DuplicateResourceException("Email already in use.");
        }
        user.setEmail(email);
        user.setFullName(req.fullName().trim());
        user.setPhone(req.phone().trim());
        if (req.password() != null && !req.password().isBlank()) {
            user.setPasswordHash(passwordEncoder.encode(req.password()));
        }
        userRepository.save(user);
        staff.setEmployeeId(req.employeeId().trim().toUpperCase());
        staff.setDesignation(req.designation() != null ? req.designation() : staff.getDesignation());
        staff.setShiftTiming(req.shiftTiming() != null ? req.shiftTiming() : staff.getShiftTiming());
        staff = staffRepository.save(staff);
        if (req.assignedBusId() != null) {
            Bus bus = busRepository.findById(req.assignedBusId())
                    .orElseThrow(() -> new ResourceNotFoundException("Bus not found."));
            bus.setStaff(staff);
            busRepository.save(bus);
        }
        return mapper.toStaffDto(staff);
    }

    @Transactional
    public void deleteStaff(Long id) {
        TransportStaff staff = staffRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Staff member not found."));
        busRepository.findByStaffId(id).forEach(b -> {
            b.setStaff(null);
            busRepository.save(b);
        });
        Long userId = staff.getUser().getId();
        staffRepository.delete(staff);
        userRepository.deleteById(userId);
    }

    // ==================== BUSES ====================
    public List<BusDto> getAllBuses(String search) {
        List<Bus> buses = busRepository.findAll();
        if (search != null && !search.isBlank()) {
            String q = search.trim().toLowerCase();
            buses = buses.stream().filter(b ->
                    b.getBusNumber().toLowerCase().contains(q) ||
                    b.getRegistrationNumber().toLowerCase().contains(q) ||
                    (b.getRoute() != null && b.getRoute().getRouteName().toLowerCase().contains(q)) ||
                    (b.getDriver() != null && b.getDriver().getUser().getFullName().toLowerCase().contains(q))
            ).toList();
        }
        return buses.stream().map(mapper::toBusDto).toList();
    }

    @Transactional
    public BusDto createBus(BusRequest req) {
        String num = req.busNumber().trim().toUpperCase();
        String reg = req.registrationNumber().trim().toUpperCase();
        if (busRepository.existsByBusNumberIgnoreCase(num)) {
            throw new DuplicateResourceException("Bus number " + num + " already exists.");
        }
        if (busRepository.existsByRegistrationNumberIgnoreCase(reg)) {
            throw new DuplicateResourceException("Registration number " + reg + " already exists.");
        }
        Bus bus = new Bus();
        bus.setBusNumber(num);
        bus.setRegistrationNumber(reg);
        bus.setModel(req.model() != null && !req.model().isBlank() ? req.model().trim() : "Standard College Coach");
        bus.setSeatCapacity(req.seatCapacity());
        bus.setAvailableSeats(req.seatCapacity());
        bus.setStatus(req.status() != null ? req.status() : BusStatus.ACTIVE);
        assignBusRelations(bus, req.driverId(), req.staffId(), req.routeId());
        return mapper.toBusDto(busRepository.save(bus));
    }

    @Transactional
    public BusDto updateBus(Long id, BusRequest req) {
        Bus bus = busRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Bus not found."));
        String num = req.busNumber().trim().toUpperCase();
        String reg = req.registrationNumber().trim().toUpperCase();
        if (!bus.getBusNumber().equalsIgnoreCase(num) && busRepository.existsByBusNumberIgnoreCase(num)) {
            throw new DuplicateResourceException("Bus number already exists.");
        }
        if (!bus.getRegistrationNumber().equalsIgnoreCase(reg) && busRepository.existsByRegistrationNumberIgnoreCase(reg)) {
            throw new DuplicateResourceException("Registration number already exists.");
        }
        long occupied = allocationRepository.countByBusIdAndActiveTrue(id);
        if (req.seatCapacity() < occupied) {
            throw new BadRequestException("Seat capacity cannot be less than currently allocated students (" + occupied + ").");
        }
        bus.setBusNumber(num);
        bus.setRegistrationNumber(reg);
        if (req.model() != null && !req.model().isBlank()) bus.setModel(req.model().trim());
        bus.setSeatCapacity(req.seatCapacity());
        bus.setAvailableSeats((int) (req.seatCapacity() - occupied));
        if (req.status() != null) bus.setStatus(req.status());
        assignBusRelations(bus, req.driverId(), req.staffId(), req.routeId());
        return mapper.toBusDto(busRepository.save(bus));
    }

    @Transactional
    public void deleteBus(Long id) {
        Bus bus = busRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Bus not found."));
        if (allocationRepository.countByBusIdAndActiveTrue(id) > 0) {
            throw new BadRequestException("Cannot delete a bus that has allocated students. Reallocate students first.");
        }
        if (attendanceRepository.existsByBusId(id)) {
            throw new BadRequestException("Cannot delete a bus that has attendance history. Mark it INACTIVE instead.");
        }
        if (tripRepository.existsByBusId(id)) {
            throw new BadRequestException("Cannot delete a bus that has trip history. Mark it INACTIVE instead.");
        }
        busRepository.delete(bus);
    }

    private void assignBusRelations(Bus bus, Long driverId, Long staffId, Long routeId) {
        if (driverId != null) {
            Driver driver = driverRepository.findById(driverId)
                    .orElseThrow(() -> new ResourceNotFoundException("Driver not found."));
            busRepository.findByDriverId(driverId).ifPresent(existing -> {
                if (!existing.getId().equals(bus.getId())) {
                    existing.setDriver(null);
                    busRepository.saveAndFlush(existing);
                }
            });
            bus.setDriver(driver);
        } else {
            bus.setDriver(null);
        }
        if (staffId != null) {
            bus.setStaff(staffRepository.findById(staffId)
                    .orElseThrow(() -> new ResourceNotFoundException("Staff member not found.")));
        } else {
            bus.setStaff(null);
        }
        if (routeId != null) {
            bus.setRoute(routeRepository.findById(routeId)
                    .orElseThrow(() -> new ResourceNotFoundException("Route not found.")));
        } else {
            bus.setRoute(null);
        }
    }

    // ==================== STUDENTS ====================
    public List<StudentDto> getAllStudents(String search) {
        List<Student> list = (search != null && !search.isBlank())
                ? studentRepository.search(search.trim())
                : studentRepository.findAll();
        return list.stream().map(mapper::toStudentDto).toList();
    }

    public StudentDto getStudentById(Long id) {
        return mapper.toStudentDto(studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found.")));
    }

    @Transactional
    public StudentDto createStudent(StudentRequest req) {
        String email = req.email().trim().toLowerCase();
        String regNo = req.registerNumber().trim().toUpperCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new DuplicateResourceException("Email already registered.");
        }
        if (studentRepository.existsByRegisterNumberIgnoreCase(regNo)) {
            throw new DuplicateResourceException("Register number already exists.");
        }
        String rawPwd = (req.password() != null && !req.password().isBlank()) ? req.password() : "Student@123";
        User user = userRepository.save(new User(email, passwordEncoder.encode(rawPwd), req.fullName().trim(), req.phone().trim(), Role.STUDENT));
        Student student = studentRepository.save(new Student(user, regNo, req.department().trim(), req.yearOfStudy(), req.address(), req.guardianPhone()));
        return mapper.toStudentDto(student);
    }

    @Transactional
    public StudentDto updateStudent(Long id, StudentRequest req) {
        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found."));
        User user = student.getUser();
        String email = req.email().trim().toLowerCase();
        if (!user.getEmail().equalsIgnoreCase(email) && userRepository.existsByEmailIgnoreCase(email)) {
            throw new DuplicateResourceException("Email already in use.");
        }
        String regNo = req.registerNumber().trim().toUpperCase();
        if (!student.getRegisterNumber().equalsIgnoreCase(regNo) && studentRepository.existsByRegisterNumberIgnoreCase(regNo)) {
            throw new DuplicateResourceException("Register number already in use.");
        }
        user.setEmail(email);
        user.setFullName(req.fullName().trim());
        user.setPhone(req.phone().trim());
        if (req.password() != null && !req.password().isBlank()) {
            user.setPasswordHash(passwordEncoder.encode(req.password()));
        }
        userRepository.save(user);
        student.setRegisterNumber(regNo);
        student.setDepartment(req.department().trim());
        student.setYearOfStudy(req.yearOfStudy());
        student.setAddress(req.address());
        student.setGuardianPhone(req.guardianPhone());
        return mapper.toStudentDto(studentRepository.save(student));
    }

    @Transactional
    public void deleteStudent(Long id) {
        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found."));
        allocationRepository.findByStudentId(id).ifPresent(alloc -> {
            Bus bus = alloc.getBus();
            allocationRepository.delete(alloc);
            syncBusAvailableSeats(bus);
        });
        Long userId = student.getUser().getId();
        studentRepository.delete(student);
        userRepository.deleteById(userId);
    }

    // ==================== ALLOCATIONS (with transactional seat sync) ====================
    @Transactional
    public StudentDto allocateStudentToBus(AllocationRequest req) {
        Student student = studentRepository.findById(req.studentId())
                .orElseThrow(() -> new ResourceNotFoundException("Student not found."));
        Bus targetBus = busRepository.findById(req.busId())
                .orElseThrow(() -> new ResourceNotFoundException("Bus not found."));
        Route targetRoute = req.routeId() != null
                ? routeRepository.findById(req.routeId()).orElseThrow(() -> new ResourceNotFoundException("Route not found."))
                : targetBus.getRoute();
        if (targetRoute == null) {
            throw new BadRequestException("Selected bus has no assigned route. Please select a route.");
        }
        if (targetBus.getStatus() != BusStatus.ACTIVE) {
            throw new BadRequestException("Cannot allocate a student to a bus that is not ACTIVE.");
        }

        StudentBusAllocation existing = allocationRepository.findByStudentId(student.getId()).orElse(null);
        Bus oldBus = null;
        if (existing != null) {
            oldBus = existing.getBus();
            if (!oldBus.getId().equals(targetBus.getId()) && targetBus.getAvailableSeats() <= 0) {
                throw new BadRequestException("No available seats on bus " + targetBus.getBusNumber() + ".");
            }
        } else if (targetBus.getAvailableSeats() <= 0) {
            throw new BadRequestException("No available seats on bus " + targetBus.getBusNumber() + ".");
        }

        if (existing == null) {
            existing = new StudentBusAllocation();
            existing.setStudent(student);
        }
        existing.setBus(targetBus);
        existing.setRoute(targetRoute);
        existing.setBoardingStop(req.boardingStop() != null ? req.boardingStop().trim() : targetRoute.getStartPoint());
        existing.setAcademicYear(req.academicYear() != null && !req.academicYear().isBlank() ? req.academicYear() : "2026-2027");
        existing.setActive(true);
        existing.setAllocatedAt(LocalDateTime.now());
        allocationRepository.saveAndFlush(existing);

        if (oldBus != null && !oldBus.getId().equals(targetBus.getId())) {
            syncBusAvailableSeats(oldBus);
        }
        syncBusAvailableSeats(targetBus);

        // Automatically initialize fee record for this academic year if missing
        String year = existing.getAcademicYear();
        if (feeRepository.findByStudentIdAndAcademicYear(student.getId(), year).isEmpty()) {
            Fee fee = new Fee();
            fee.setStudent(student);
            fee.setAcademicYear(year);
            fee.setTotalAmount(targetRoute.getAnnualFee());
            fee.setPaidAmount(BigDecimal.ZERO);
            fee.setDueDate(LocalDate.now().plusMonths(1));
            fee.recalculate();
            feeRepository.save(fee);
        }

        return mapper.toStudentDto(student);
    }

    private void syncBusAvailableSeats(Bus bus) {
        long occupied = allocationRepository.countByBusIdAndActiveTrue(bus.getId());
        int available = Math.max(0, bus.getSeatCapacity() - (int) occupied);
        bus.setAvailableSeats(available);
        busRepository.save(bus);
    }

    // ==================== APPLICATIONS ====================
    public List<ApplicationDto> getAllApplications(ApplicationStatus status) {
        List<TransportApplication> list = (status != null)
                ? applicationRepository.findByStatusOrderByAppliedAtDesc(status)
                : applicationRepository.findAllByOrderByAppliedAtDesc();
        return list.stream().map(mapper::toApplicationDto).toList();
    }

    @Transactional
    public ApplicationDto submitApplication(String userEmail, ApplicationCreateRequest req) {
        User user = userRepository.findByEmailIgnoreCase(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        Student student = studentRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found."));
        String year = (req.academicYear() != null && !req.academicYear().isBlank()) ? req.academicYear().trim() : "2026-2027";
        if (applicationRepository.existsByStudentIdAndAcademicYearAndStatus(student.getId(), year, ApplicationStatus.PENDING)) {
            throw new DuplicateResourceException("You already have a pending transport application for " + year + ".");
        }
        Route route = routeRepository.findById(req.routeId())
                .orElseThrow(() -> new ResourceNotFoundException("Selected route not found."));
        TransportApplication app = new TransportApplication();
        app.setStudent(student);
        app.setRoute(route);
        app.setPreferredStop(req.preferredStop().trim());
        app.setAcademicYear(year);
        app.setStatus(ApplicationStatus.PENDING);
        return mapper.toApplicationDto(applicationRepository.save(app));
    }

    @Transactional
    public ApplicationDto reviewApplication(Long appId, ApplicationReviewRequest req, String adminEmail) {
        TransportApplication app = applicationRepository.findById(appId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found."));
        if (app.getStatus() != ApplicationStatus.PENDING) {
            throw new BadRequestException("This application has already been reviewed (" + app.getStatus() + ").");
        }
        User admin = userRepository.findByEmailIgnoreCase(adminEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Reviewer not found."));
        app.setStatus(req.status());
        app.setRemarks(req.remarks());
        app.setReviewedBy(admin);
        app.setReviewedAt(LocalDateTime.now());
        app = applicationRepository.save(app);

        if (req.status() == ApplicationStatus.APPROVED && req.busId() != null) {
            allocateStudentToBus(new AllocationRequest(
                    app.getStudent().getId(),
                    req.busId(),
                    app.getRoute().getId(),
                    req.boardingStop() != null && !req.boardingStop().isBlank() ? req.boardingStop() : app.getPreferredStop(),
                    app.getAcademicYear()
            ));
        }
        return mapper.toApplicationDto(app);
    }

    public List<ApplicationDto> getStudentApplications(String userEmail) {
        User user = userRepository.findByEmailIgnoreCase(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        Student student = studentRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found."));
        return applicationRepository.findByStudentIdOrderByAppliedAtDesc(student.getId())
                .stream().map(mapper::toApplicationDto).toList();
    }

    // ==================== SELF PROFILES ====================
    @Transactional
    public StudentDto updateStudentProfile(String email, StudentProfileUpdateRequest req) {
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        Student student = studentRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found."));
        user.setFullName(req.fullName().trim());
        user.setPhone(req.phone().trim());
        userRepository.save(user);
        student.setDepartment(req.department().trim());
        student.setYearOfStudy(req.yearOfStudy());
        student.setAddress(req.address());
        student.setGuardianPhone(req.guardianPhone());
        return mapper.toStudentDto(studentRepository.save(student));
    }

    @Transactional
    public DriverDto updateDriverProfile(String email, DriverProfileUpdateRequest req) {
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        Driver driver = driverRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Driver profile not found."));
        user.setFullName(req.fullName().trim());
        user.setPhone(req.phone().trim());
        userRepository.save(user);
        driver.setAddress(req.address());
        return mapper.toDriverDto(driverRepository.save(driver));
    }

    @Transactional
    public StaffDto updateStaffProfile(String email, StaffProfileUpdateRequest req) {
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        TransportStaff staff = staffRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Staff profile not found."));
        user.setFullName(req.fullName().trim());
        user.setPhone(req.phone().trim());
        userRepository.save(user);
        if (req.shiftTiming() != null && !req.shiftTiming().isBlank()) {
            staff.setShiftTiming(req.shiftTiming().trim());
        }
        return mapper.toStaffDto(staffRepository.save(staff));
    }
}
