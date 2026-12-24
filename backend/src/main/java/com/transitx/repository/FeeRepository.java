package com.transitx.repository;

import com.transitx.entity.Fee;
import com.transitx.entity.FeeStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface FeeRepository extends JpaRepository<Fee, Long> {
    List<Fee> findByStudentIdOrderByAcademicYearDesc(Long studentId);
    Optional<Fee> findByStudentIdAndAcademicYear(Long studentId, String academicYear);
    List<Fee> findByStatus(FeeStatus status);

    @Query("SELECT COALESCE(SUM(f.totalAmount), 0) FROM Fee f")
    BigDecimal sumTotalAmount();

    @Query("SELECT COALESCE(SUM(f.paidAmount), 0) FROM Fee f")
    BigDecimal sumPaidAmount();

    @Query("SELECT COALESCE(SUM(f.pendingAmount), 0) FROM Fee f")
    BigDecimal sumPendingAmount();
}
