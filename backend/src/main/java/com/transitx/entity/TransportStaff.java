package com.transitx.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "transport_staff")
public class TransportStaff {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(name = "employee_id", nullable = false, unique = true, length = 40)
    private String employeeId;

    @Column(nullable = false, length = 80)
    private String designation = "Bus Attendant & Coordinator";

    @Column(name = "shift_timing", length = 60)
    private String shiftTiming = "06:30 AM - 06:00 PM";

    public TransportStaff() {}

    public TransportStaff(User user, String employeeId, String designation, String shiftTiming) {
        this.user = user;
        this.employeeId = employeeId;
        this.designation = designation != null ? designation : "Bus Attendant & Coordinator";
        this.shiftTiming = shiftTiming != null ? shiftTiming : "06:30 AM - 06:00 PM";
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public String getEmployeeId() { return employeeId; }
    public void setEmployeeId(String employeeId) { this.employeeId = employeeId; }
    public String getDesignation() { return designation; }
    public void setDesignation(String designation) { this.designation = designation; }
    public String getShiftTiming() { return shiftTiming; }
    public void setShiftTiming(String shiftTiming) { this.shiftTiming = shiftTiming; }
}
