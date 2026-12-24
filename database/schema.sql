-- =============================================================================
-- TransitX - Smart College Transport Management System
-- MySQL Database Schema (transitx_db)
-- Compatible with MySQL 8.0+
-- =============================================================================

CREATE DATABASE IF NOT EXISTS transitx_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE transitx_db;

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS password_reset_tokens;
DROP TABLE IF EXISTS trips;
DROP TABLE IF EXISTS attendance;
DROP TABLE IF EXISTS payments;
DROP TABLE IF EXISTS fees;
DROP TABLE IF EXISTS student_bus_allocations;
DROP TABLE IF EXISTS transport_applications;
DROP TABLE IF EXISTS buses;
DROP TABLE IF EXISTS route_stops;
DROP TABLE IF EXISTS routes;
DROP TABLE IF EXISTS transport_staff;
DROP TABLE IF EXISTS drivers;
DROP TABLE IF EXISTS students;
DROP TABLE IF EXISTS admins;
DROP TABLE IF EXISTS users;

SET FOREIGN_KEY_CHECKS = 1;

-- 1. Core Users (Authentication & RBAC)
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(120) NOT NULL,
    phone VARCHAR(20),
    role ENUM('ADMIN', 'STUDENT', 'DRIVER', 'STAFF') NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_users_role (role),
    INDEX idx_users_email (email)
) ENGINE=InnoDB;

-- 2. Admin Profiles
CREATE TABLE admins (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    employee_id VARCHAR(40) NOT NULL UNIQUE,
    designation VARCHAR(80) NOT NULL DEFAULT 'Transport Administrator',
    CONSTRAINT fk_admins_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 3. Student Profiles
CREATE TABLE students (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    register_number VARCHAR(40) NOT NULL UNIQUE,
    department VARCHAR(80) NOT NULL,
    year_of_study INT NOT NULL CHECK (year_of_study BETWEEN 1 AND 6),
    address VARCHAR(255),
    guardian_phone VARCHAR(20),
    CONSTRAINT fk_students_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_students_dept (department),
    INDEX idx_students_reg (register_number)
) ENGINE=InnoDB;

-- 4. Driver Profiles
CREATE TABLE drivers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    employee_id VARCHAR(40) NOT NULL UNIQUE,
    license_number VARCHAR(60) NOT NULL UNIQUE,
    license_expiry DATE,
    experience_years INT NOT NULL DEFAULT 0,
    address VARCHAR(255),
    CONSTRAINT fk_drivers_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 5. Transport Staff Profiles
CREATE TABLE transport_staff (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    employee_id VARCHAR(40) NOT NULL UNIQUE,
    designation VARCHAR(80) NOT NULL DEFAULT 'Bus Attendant & Coordinator',
    shift_timing VARCHAR(60) DEFAULT '06:30 AM - 06:00 PM',
    CONSTRAINT fk_staff_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 6. Routes
CREATE TABLE routes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    route_code VARCHAR(30) NOT NULL UNIQUE,
    route_name VARCHAR(120) NOT NULL,
    start_point VARCHAR(120) NOT NULL,
    end_point VARCHAR(120) NOT NULL,
    distance_km DECIMAL(6, 2) NOT NULL DEFAULT 0.00,
    estimated_duration_mins INT NOT NULL DEFAULT 45,
    annual_fee DECIMAL(10, 2) NOT NULL DEFAULT 15000.00,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 7. Route Stops
CREATE TABLE route_stops (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    route_id BIGINT NOT NULL,
    stop_name VARCHAR(120) NOT NULL,
    stop_order INT NOT NULL,
    pickup_time VARCHAR(20),
    landmark VARCHAR(150),
    CONSTRAINT fk_route_stops_route FOREIGN KEY (route_id) REFERENCES routes(id) ON DELETE CASCADE,
    CONSTRAINT uq_route_stop_order UNIQUE (route_id, stop_order),
    INDEX idx_route_stops_route (route_id)
) ENGINE=InnoDB;

-- 8. Buses
CREATE TABLE buses (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    bus_number VARCHAR(30) NOT NULL UNIQUE,
    registration_number VARCHAR(40) NOT NULL UNIQUE,
    model VARCHAR(80) DEFAULT 'Standard College Coach',
    seat_capacity INT NOT NULL CHECK (seat_capacity > 0),
    available_seats INT NOT NULL CHECK (available_seats >= 0),
    status ENUM('ACTIVE', 'MAINTENANCE', 'INACTIVE') NOT NULL DEFAULT 'ACTIVE',
    driver_id BIGINT UNIQUE,
    staff_id BIGINT,
    route_id BIGINT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_buses_driver FOREIGN KEY (driver_id) REFERENCES drivers(id) ON DELETE SET NULL,
    CONSTRAINT fk_buses_staff FOREIGN KEY (staff_id) REFERENCES transport_staff(id) ON DELETE SET NULL,
    CONSTRAINT fk_buses_route FOREIGN KEY (route_id) REFERENCES routes(id) ON DELETE SET NULL,
    CONSTRAINT chk_available_le_capacity CHECK (available_seats <= seat_capacity)
) ENGINE=InnoDB;

-- 9. Student Transport Applications
CREATE TABLE transport_applications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT NOT NULL,
    route_id BIGINT NOT NULL,
    preferred_stop VARCHAR(120) NOT NULL,
    academic_year VARCHAR(20) NOT NULL DEFAULT '2026-2027',
    status ENUM('PENDING', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
    remarks VARCHAR(300),
    reviewed_by BIGINT,
    applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    reviewed_at TIMESTAMP NULL,
    CONSTRAINT fk_app_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    CONSTRAINT fk_app_route FOREIGN KEY (route_id) REFERENCES routes(id) ON DELETE RESTRICT,
    CONSTRAINT fk_app_reviewer FOREIGN KEY (reviewed_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_app_status (status),
    INDEX idx_app_student (student_id)
) ENGINE=InnoDB;

-- 10. Student Bus Allocations (Active current assignment)
CREATE TABLE student_bus_allocations (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT NOT NULL UNIQUE,
    bus_id BIGINT NOT NULL,
    route_id BIGINT NOT NULL,
    boarding_stop VARCHAR(120),
    academic_year VARCHAR(20) NOT NULL DEFAULT '2026-2027',
    active BOOLEAN NOT NULL DEFAULT TRUE,
    allocated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_alloc_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    CONSTRAINT fk_alloc_bus FOREIGN KEY (bus_id) REFERENCES buses(id) ON DELETE RESTRICT,
    CONSTRAINT fk_alloc_route FOREIGN KEY (route_id) REFERENCES routes(id) ON DELETE RESTRICT,
    INDEX idx_alloc_bus (bus_id)
) ENGINE=InnoDB;

-- 11. Fees (One record per student per academic year)
CREATE TABLE fees (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT NOT NULL,
    academic_year VARCHAR(20) NOT NULL DEFAULT '2026-2027',
    total_amount DECIMAL(10, 2) NOT NULL CHECK (total_amount >= 0),
    paid_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00 CHECK (paid_amount >= 0),
    pending_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00 CHECK (pending_amount >= 0),
    status ENUM('PENDING', 'PARTIAL', 'PAID') NOT NULL DEFAULT 'PENDING',
    due_date DATE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_fees_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    CONSTRAINT uq_fee_student_year UNIQUE (student_id, academic_year),
    INDEX idx_fees_status (status)
) ENGINE=InnoDB;

-- 12. Payments (Supports partial payments & demo receipts)
CREATE TABLE payments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    fee_id BIGINT NOT NULL,
    receipt_number VARCHAR(50) NOT NULL UNIQUE,
    amount DECIMAL(10, 2) NOT NULL CHECK (amount > 0),
    payment_method ENUM('DEMO_ONLINE', 'CASH', 'UPI', 'CARD', 'BANK_TRANSFER') NOT NULL DEFAULT 'DEMO_ONLINE',
    transaction_ref VARCHAR(100),
    demo_payment BOOLEAN NOT NULL DEFAULT TRUE,
    notes VARCHAR(255),
    paid_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    recorded_by BIGINT,
    CONSTRAINT fk_payments_fee FOREIGN KEY (fee_id) REFERENCES fees(id) ON DELETE CASCADE,
    CONSTRAINT fk_payments_recorder FOREIGN KEY (recorded_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_payments_fee (fee_id),
    INDEX idx_payments_date (paid_at)
) ENGINE=InnoDB;

-- 13. Attendance (Duplicate prevented per student per date)
CREATE TABLE attendance (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT NOT NULL,
    bus_id BIGINT NOT NULL,
    attendance_date DATE NOT NULL,
    status ENUM('PRESENT', 'ABSENT') NOT NULL,
    remarks VARCHAR(200),
    marked_by BIGINT,
    marked_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_att_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    CONSTRAINT fk_att_bus FOREIGN KEY (bus_id) REFERENCES buses(id) ON DELETE RESTRICT,
    CONSTRAINT fk_att_marker FOREIGN KEY (marked_by) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT uq_att_student_date UNIQUE (student_id, attendance_date),
    INDEX idx_att_date (attendance_date),
    INDEX idx_att_bus_date (bus_id, attendance_date)
) ENGINE=InnoDB;

-- 14. Trips (Driver daily trip status tracking)
CREATE TABLE trips (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    bus_id BIGINT NOT NULL,
    driver_id BIGINT NOT NULL,
    route_id BIGINT NOT NULL,
    trip_date DATE NOT NULL,
    trip_type ENUM('MORNING', 'EVENING') NOT NULL DEFAULT 'MORNING',
    status ENUM('NOT_STARTED', 'IN_PROGRESS', 'COMPLETED') NOT NULL DEFAULT 'NOT_STARTED',
    started_at TIMESTAMP NULL,
    completed_at TIMESTAMP NULL,
    notes VARCHAR(255),
    CONSTRAINT fk_trips_bus FOREIGN KEY (bus_id) REFERENCES buses(id) ON DELETE CASCADE,
    CONSTRAINT fk_trips_driver FOREIGN KEY (driver_id) REFERENCES drivers(id) ON DELETE CASCADE,
    CONSTRAINT fk_trips_route FOREIGN KEY (route_id) REFERENCES routes(id) ON DELETE RESTRICT,
    CONSTRAINT uq_trip_bus_date_type UNIQUE (bus_id, trip_date, trip_type),
    INDEX idx_trips_date (trip_date)
) ENGINE=InnoDB;

-- 15. Password Reset Tokens
CREATE TABLE password_reset_tokens (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    token VARCHAR(120) NOT NULL UNIQUE,
    expires_at TIMESTAMP NOT NULL,
    used BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_prt_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;
