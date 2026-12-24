package com.transitx.repository;

import com.transitx.entity.Attendance;
import com.transitx.entity.AttendanceStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface AttendanceRepository extends JpaRepository<Attendance, Long> {
    Optional<Attendance> findByStudentIdAndAttendanceDate(Long studentId, LocalDate date);
    boolean existsByStudentIdAndAttendanceDate(Long studentId, LocalDate date);
    boolean existsByBusId(Long busId);
    List<Attendance> findByStudentIdOrderByAttendanceDateDesc(Long studentId);
    List<Attendance> findByBusIdAndAttendanceDateOrderByStudentRegisterNumberAsc(Long busId, LocalDate date);
    List<Attendance> findByBusIdOrderByAttendanceDateDesc(Long busId);
    List<Attendance> findByAttendanceDateOrderByBusBusNumberAsc(LocalDate date);
    List<Attendance> findAllByOrderByAttendanceDateDesc();
    long countByStudentId(Long studentId);
    long countByStudentIdAndStatus(Long studentId, AttendanceStatus status);
    long countByAttendanceDateAndStatus(LocalDate date, AttendanceStatus status);
    long countByStatus(AttendanceStatus status);
}
