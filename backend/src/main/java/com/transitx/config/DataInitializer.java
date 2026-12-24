package com.transitx.config;

import com.transitx.entity.*;
import com.transitx.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Controlled optional demonstration data initializer.
 * Runs ONLY when the database has zero users and transitx.seed.enabled=true.
 */
@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    @Value("${transitx.seed.enabled:true}")
    private boolean seedEnabled;

    private final UserRepository userRepository;
    private final AdminRepository adminRepository;
    private final StudentRepository studentRepository;
    private final DriverRepository driverRepository;
    private final TransportStaffRepository staffRepository;
    private final RouteRepository routeRepository;
    private final BusRepository busRepository;
    private final TransportApplicationRepository applicationRepository;
    private final StudentBusAllocationRepository allocationRepository;
    private final FeeRepository feeRepository;
    private final PaymentRepository paymentRepository;
    private final AttendanceRepository attendanceRepository;
    private final TripRepository tripRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(UserRepository userRepository,
                           AdminRepository adminRepository,
                           StudentRepository studentRepository,
                           DriverRepository driverRepository,
                           TransportStaffRepository staffRepository,
                           RouteRepository routeRepository,
                           BusRepository busRepository,
                           TransportApplicationRepository applicationRepository,
                           StudentBusAllocationRepository allocationRepository,
                           FeeRepository feeRepository,
                           PaymentRepository paymentRepository,
                           AttendanceRepository attendanceRepository,
                           TripRepository tripRepository,
                           PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.adminRepository = adminRepository;
        this.studentRepository = studentRepository;
        this.driverRepository = driverRepository;
        this.staffRepository = staffRepository;
        this.routeRepository = routeRepository;
        this.busRepository = busRepository;
        this.applicationRepository = applicationRepository;
        this.allocationRepository = allocationRepository;
        this.feeRepository = feeRepository;
        this.paymentRepository = paymentRepository;
        this.attendanceRepository = attendanceRepository;
        this.tripRepository = tripRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (!seedEnabled || userRepository.count() > 0) {
            return;
        }
        log.info("Seeding TransitX initial demonstration dataset...");

        // 1. Admin
        User adminUser = userRepository.save(new User("admin@transitx.edu", passwordEncoder.encode("Admin@123"),
                "Dr. Meera Sundaram", "9840010001", Role.ADMIN));
        adminRepository.save(new Admin(adminUser, "TX-ADM-001", "Chief Transport Officer"));

        // 2. Staff
        User staff1User = userRepository.save(new User("staff1@transitx.edu", passwordEncoder.encode("Staff@123"),
                "Kavitha Rajan", "9840020001", Role.STAFF));
        TransportStaff staff1 = staffRepository.save(new TransportStaff(staff1User, "TX-STF-101", "Senior Route Coordinator", "06:30 AM - 05:30 PM"));

        User staff2User = userRepository.save(new User("staff2@transitx.edu", passwordEncoder.encode("Staff@123"),
                "Suresh Babu", "9840020002", Role.STAFF));
        TransportStaff staff2 = staffRepository.save(new TransportStaff(staff2User, "TX-STF-102", "Bus Attendant & Coordinator", "06:45 AM - 05:45 PM"));

        // 3. Drivers
        User drv1User = userRepository.save(new User("driver1@transitx.edu", passwordEncoder.encode("Driver@123"),
                "Murugan Velu", "9840030001", Role.DRIVER));
        Driver drv1 = driverRepository.save(new Driver(drv1User, "TX-DRV-201", "TN-01-2018-004821", LocalDate.of(2029, 8, 15), 11, "Tambaram, Chennai"));

        User drv2User = userRepository.save(new User("driver2@transitx.edu", passwordEncoder.encode("Driver@123"),
                "Ramesh Krishnan", "9840030002", Role.DRIVER));
        Driver drv2 = driverRepository.save(new Driver(drv2User, "TX-DRV-202", "TN-09-2019-007532", LocalDate.of(2028, 11, 20), 8, "Velachery, Chennai"));

        User drv3User = userRepository.save(new User("driver3@transitx.edu", passwordEncoder.encode("Driver@123"),
                "Senthil Kumar", "9840030003", Role.DRIVER));
        Driver drv3 = driverRepository.save(new Driver(drv3User, "TX-DRV-203", "TN-07-2020-003914", LocalDate.of(2030, 3, 10), 6, "Adyar, Chennai"));

        // 4. Routes & Stops
        Route r1 = new Route();
        r1.setRouteCode("R-101");
        r1.setRouteName("North Corridor Express");
        r1.setStartPoint("Anna Nagar Roundtana");
        r1.setEndPoint("TransitX Main Campus");
        r1.setDistanceKm(new BigDecimal("22.50"));
        r1.setEstimatedDurationMins(55);
        r1.setAnnualFee(new BigDecimal("18000.00"));
        r1.getStops().addAll(List.of(
                new RouteStop(r1, "Anna Nagar Roundtana", 1, "07:10 AM", "Near Tower Park"),
                new RouteStop(r1, "Koyambedu Junction", 2, "07:25 AM", "Metro Gate 2"),
                new RouteStop(r1, "Vadapalani Signal", 3, "07:40 AM", "Forum Mall Side"),
                new RouteStop(r1, "Guindy Kathipara", 4, "07:55 AM", "Flyover Bus Bay"),
                new RouteStop(r1, "TransitX Main Campus", 5, "08:15 AM", "Academic Block Gate")
        ));
        r1 = routeRepository.save(r1);

        Route r2 = new Route();
        r2.setRouteCode("R-102");
        r2.setRouteName("South Tech Park Line");
        r2.setStartPoint("Tambaram Sanatorium");
        r2.setEndPoint("TransitX Main Campus");
        r2.setDistanceKm(new BigDecimal("16.80"));
        r2.setEstimatedDurationMins(42);
        r2.setAnnualFee(new BigDecimal("15000.00"));
        r2.getStops().addAll(List.of(
                new RouteStop(r2, "Tambaram Sanatorium", 1, "07:20 AM", "Railway Station Road"),
                new RouteStop(r2, "Chromepet MIT Gate", 2, "07:32 AM", "GST Main Road"),
                new RouteStop(r2, "Pallavaram Signal", 3, "07:42 AM", "Airport Approach"),
                new RouteStop(r2, "Sholinganallur Hub", 4, "07:58 AM", "Signal Stop"),
                new RouteStop(r2, "TransitX Main Campus", 5, "08:15 AM", "Academic Block Gate")
        ));
        r2 = routeRepository.save(r2);

        Route r3 = new Route();
        r3.setRouteCode("R-103");
        r3.setRouteName("Coastal Adyar Shuttle");
        r3.setStartPoint("Adyar Depot");
        r3.setEndPoint("TransitX Main Campus");
        r3.setDistanceKm(new BigDecimal("14.20"));
        r3.setEstimatedDurationMins(38);
        r3.setAnnualFee(new BigDecimal("14000.00"));
        r3.getStops().addAll(List.of(
                new RouteStop(r3, "Adyar Depot", 1, "07:25 AM", "Depot Main Gate"),
                new RouteStop(r3, "Thiruvanmiyur Signal", 2, "07:38 AM", "Marundeeswarar Kovil"),
                new RouteStop(r3, "Perungudi Toll", 3, "07:52 AM", "OMR Service Lane"),
                new RouteStop(r3, "TransitX Main Campus", 4, "08:15 AM", "Academic Block Gate")
        ));
        r3 = routeRepository.save(r3);

        // 5. Buses
        Bus b1 = new Bus();
        b1.setBusNumber("TX-BUS-01");
        b1.setRegistrationNumber("TN-01-TX-1001");
        b1.setModel("Ashok Leyland Viking 45S");
        b1.setSeatCapacity(45);
        b1.setAvailableSeats(42);
        b1.setStatus(BusStatus.ACTIVE);
        b1.setDriver(drv1);
        b1.setStaff(staff1);
        b1.setRoute(r1);
        b1 = busRepository.save(b1);

        Bus b2 = new Bus();
        b2.setBusNumber("TX-BUS-02");
        b2.setRegistrationNumber("TN-01-TX-1002");
        b2.setModel("Tata Starbus Ultra 40S");
        b2.setSeatCapacity(40);
        b2.setAvailableSeats(39);
        b2.setStatus(BusStatus.ACTIVE);
        b2.setDriver(drv2);
        b2.setStaff(staff2);
        b2.setRoute(r2);
        b2 = busRepository.save(b2);

        Bus b3 = new Bus();
        b3.setBusNumber("TX-BUS-03");
        b3.setRegistrationNumber("TN-01-TX-1003");
        b3.setModel("Eicher Skyline Pro 36S");
        b3.setSeatCapacity(36);
        b3.setAvailableSeats(36);
        b3.setStatus(BusStatus.ACTIVE);
        b3.setDriver(drv3);
        b3.setStaff(staff1);
        b3.setRoute(r3);
        b3 = busRepository.save(b3);

        Bus b4 = new Bus();
        b4.setBusNumber("TX-BUS-04");
        b4.setRegistrationNumber("TN-01-TX-1004");
        b4.setModel("Ashok Leyland Lynx 40S");
        b4.setSeatCapacity(40);
        b4.setAvailableSeats(40);
        b4.setStatus(BusStatus.MAINTENANCE);
        busRepository.save(b4);

        // 6. Students
        Student s1 = createStudent("arjun@transitx.edu", "Arjun Nair", "9840100001", "22CSE101", "Computer Science", 3, "Anna Nagar East", "9840199001");
        Student s2 = createStudent("priya@transitx.edu", "Priya Sharma", "9840100002", "22ECE108", "Electronics & Comm", 3, "Vadapalani", "9840199002");
        Student s3 = createStudent("rohan@transitx.edu", "Rohan Verma", "9840100003", "23ME014", "Mechanical Engg", 2, "Guindy", "9840199003");
        Student s4 = createStudent("sneha@transitx.edu", "Sneha Iyer", "9840100004", "23IT042", "Information Tech", 2, "Chromepet", "9840199004");
        Student s5 = createStudent("karthik@transitx.edu", "Karthik Raja", "9840100005", "24AIDS021", "AI & Data Science", 1, "Thiruvanmiyur", "9840199005");

        // 7. Allocations
        allocate(s1, b1, r1, "Anna Nagar Roundtana");
        allocate(s2, b1, r1, "Vadapalani Signal");
        allocate(s3, b1, r1, "Guindy Kathipara");
        allocate(s4, b2, r2, "Chromepet MIT Gate");

        // 8. Applications
        saveApp(s1, r1, "Anna Nagar Roundtana", ApplicationStatus.APPROVED, "Allocated to TX-BUS-01", adminUser);
        saveApp(s2, r1, "Vadapalani Signal", ApplicationStatus.APPROVED, "Allocated to TX-BUS-01", adminUser);
        saveApp(s4, r2, "Chromepet MIT Gate", ApplicationStatus.APPROVED, "Allocated to TX-BUS-02", adminUser);
        saveApp(s5, r3, "Thiruvanmiyur Signal", ApplicationStatus.PENDING, null, null);

        // 9. Fees & Demo Payments
        Fee f1 = saveFee(s1, "18000.00", "18000.00");
        savePayment(f1, "TXR-20260715-A1B2C3", "18000.00", PaymentMethod.BANK_TRANSFER, false, "Full annual fee received", adminUser, LocalDateTime.now().minusDays(45));

        Fee f2 = saveFee(s2, "18000.00", "10000.00");
        savePayment(f2, "TXR-20260802-D4E5F6", "10000.00", PaymentMethod.DEMO_ONLINE, true, "First installment (demo transaction)", s2.getUser(), LocalDateTime.now().minusDays(22));

        saveFee(s3, "18000.00", "0.00");

        Fee f4 = saveFee(s4, "15000.00", "7500.00");
        savePayment(f4, "TXR-20260810-G7H8I9", "7500.00", PaymentMethod.UPI, false, "Semester 1 installment", adminUser, LocalDateTime.now().minusDays(12));

        // 10. Attendance History (last 5 days including today)
        LocalDate today = LocalDate.now();
        for (int i = 4; i >= 0; i--) {
            LocalDate d = today.minusDays(i);
            saveAtt(s1, b1, d, AttendanceStatus.PRESENT, staff1User);
            saveAtt(s2, b1, d, i == 2 ? AttendanceStatus.ABSENT : AttendanceStatus.PRESENT, staff1User);
            saveAtt(s3, b1, d, i == 1 ? AttendanceStatus.ABSENT : AttendanceStatus.PRESENT, staff1User);
            saveAtt(s4, b2, d, AttendanceStatus.PRESENT, staff2User);
        }

        // 11. Today's Trip
        Trip trip = new Trip();
        trip.setBus(b1);
        trip.setDriver(drv1);
        trip.setRoute(r1);
        trip.setTripDate(today);
        trip.setTripType(TripType.MORNING);
        trip.setStatus(TripStatus.IN_PROGRESS);
        trip.setStartedAt(LocalDateTime.now().minusMinutes(25));
        trip.setNotes("On schedule — passing Vadapalani Signal");
        tripRepository.save(trip);

        log.info("TransitX demonstration dataset initialized successfully.");
    }

    private Student createStudent(String email, String name, String phone, String regNo, String dept, int year, String addr, String gPhone) {
        User u = userRepository.save(new User(email, passwordEncoder.encode("Student@123"), name, phone, Role.STUDENT));
        return studentRepository.save(new Student(u, regNo, dept, year, addr, gPhone));
    }

    private void allocate(Student s, Bus b, Route r, String stop) {
        StudentBusAllocation a = new StudentBusAllocation();
        a.setStudent(s);
        a.setBus(b);
        a.setRoute(r);
        a.setBoardingStop(stop);
        a.setAcademicYear("2026-2027");
        a.setActive(true);
        allocationRepository.save(a);
    }

    private void saveApp(Student s, Route r, String stop, ApplicationStatus status, String remarks, User reviewer) {
        TransportApplication app = new TransportApplication();
        app.setStudent(s);
        app.setRoute(r);
        app.setPreferredStop(stop);
        app.setAcademicYear("2026-2027");
        app.setStatus(status);
        app.setRemarks(remarks);
        if (reviewer != null) {
            app.setReviewedBy(reviewer);
            app.setReviewedAt(LocalDateTime.now().minusDays(30));
        }
        applicationRepository.save(app);
    }

    private Fee saveFee(Student s, String total, String paid) {
        Fee f = new Fee();
        f.setStudent(s);
        f.setAcademicYear("2026-2027");
        f.setTotalAmount(new BigDecimal(total));
        f.setPaidAmount(new BigDecimal(paid));
        f.setDueDate(LocalDate.now().plusDays(30));
        f.recalculate();
        return feeRepository.save(f);
    }

    private void savePayment(Fee f, String receipt, String amt, PaymentMethod method, boolean demo, String notes, User recorder, LocalDateTime paidAt) {
        Payment p = new Payment();
        p.setFee(f);
        p.setReceiptNumber(receipt);
        p.setAmount(new BigDecimal(amt));
        p.setPaymentMethod(method);
        p.setDemoPayment(demo);
        p.setTransactionRef((demo ? "DEMO-" : "REF-") + receipt.substring(receipt.length() - 6));
        p.setNotes(notes);
        p.setRecordedBy(recorder);
        p.setPaidAt(paidAt);
        paymentRepository.save(p);
    }

    private void saveAtt(Student s, Bus b, LocalDate date, AttendanceStatus status, User marker) {
        Attendance a = new Attendance();
        a.setStudent(s);
        a.setBus(b);
        a.setAttendanceDate(date);
        a.setStatus(status);
        a.setRemarks(status == AttendanceStatus.ABSENT ? "Not boarded" : "Boarded on time");
        a.setMarkedBy(marker);
        attendanceRepository.save(a);
    }
}
