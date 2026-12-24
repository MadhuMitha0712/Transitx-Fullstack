package com.transitx.repository;

import com.transitx.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface PaymentRepository extends JpaRepository<Payment, Long> {
    List<Payment> findByFeeIdOrderByPaidAtDesc(Long feeId);
    List<Payment> findByFeeStudentIdOrderByPaidAtDesc(Long studentId);
    List<Payment> findAllByOrderByPaidAtDesc();
    Optional<Payment> findByReceiptNumber(String receiptNumber);
}
