package com.transitx.service;

import com.transitx.dto.EntityDtos.*;
import com.transitx.entity.*;
import com.transitx.exception.BadRequestException;
import com.transitx.exception.ResourceNotFoundException;
import com.transitx.repository.*;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;

@Service
public class FeeService {

    private final FeeRepository feeRepository;
    private final PaymentRepository paymentRepository;
    private final StudentRepository studentRepository;
    private final UserRepository userRepository;
    private final DtoMapper mapper;

    public FeeService(FeeRepository feeRepository,
                      PaymentRepository paymentRepository,
                      StudentRepository studentRepository,
                      UserRepository userRepository,
                      DtoMapper mapper) {
        this.feeRepository = feeRepository;
        this.paymentRepository = paymentRepository;
        this.studentRepository = studentRepository;
        this.userRepository = userRepository;
        this.mapper = mapper;
    }

    public List<FeeDto> getAllFees(FeeStatus status) {
        List<Fee> fees = (status != null) ? feeRepository.findByStatus(status) : feeRepository.findAll();
        return fees.stream().map(mapper::toFeeDto).toList();
    }

    public List<PaymentDto> getAllPayments() {
        return paymentRepository.findAllByOrderByPaidAtDesc().stream().map(mapper::toPaymentDto).toList();
    }

    public List<FeeDto> getStudentFees(String userEmail) {
        Student student = getStudentByEmail(userEmail);
        return feeRepository.findByStudentIdOrderByAcademicYearDesc(student.getId())
                .stream().map(mapper::toFeeDto).toList();
    }

    public List<PaymentDto> getStudentPayments(String userEmail) {
        Student student = getStudentByEmail(userEmail);
        return paymentRepository.findByFeeStudentIdOrderByPaidAtDesc(student.getId())
                .stream().map(mapper::toPaymentDto).toList();
    }

    @Transactional
    public FeeDto setOrUpdateFee(FeeSetRequest req) {
        Student student = studentRepository.findById(req.studentId())
                .orElseThrow(() -> new ResourceNotFoundException("Student not found."));
        String year = req.academicYear().trim();
        Fee fee = feeRepository.findByStudentIdAndAcademicYear(student.getId(), year)
                .orElseGet(() -> {
                    Fee f = new Fee();
                    f.setStudent(student);
                    f.setAcademicYear(year);
                    f.setPaidAmount(BigDecimal.ZERO);
                    return f;
                });
        if (req.totalAmount().compareTo(fee.getPaidAmount()) < 0) {
            throw new BadRequestException("Total fee cannot be less than already paid amount (" + fee.getPaidAmount() + ").");
        }
        fee.setTotalAmount(req.totalAmount());
        fee.setDueDate(req.dueDate() != null ? req.dueDate() : LocalDate.now().plusMonths(1));
        fee.recalculate();
        return mapper.toFeeDto(feeRepository.save(fee));
    }

    @Transactional
    public PaymentDto recordPayment(PaymentRequest req, String recorderEmail, boolean studentSelfDemo) {
        Fee fee = feeRepository.findById(req.feeId())
                .orElseThrow(() -> new ResourceNotFoundException("Fee record not found."));
        User recorder = userRepository.findByEmailIgnoreCase(recorderEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));

        if (studentSelfDemo) {
            Student student = getStudentByEmail(recorderEmail);
            if (!fee.getStudent().getId().equals(student.getId())) {
                throw new AccessDeniedException("Students can only pay their own transport fees.");
            }
        }

        if (fee.getPendingAmount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new BadRequestException("This fee is already fully paid.");
        }
        if (req.amount().compareTo(fee.getPendingAmount()) > 0) {
            throw new BadRequestException("Payment amount exceeds pending balance of ₹" + fee.getPendingAmount() + ".");
        }

        boolean isDemo = studentSelfDemo || req.paymentMethod() == PaymentMethod.DEMO_ONLINE;
        String datePart = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        String randPart = UUID.randomUUID().toString().replace("-", "").substring(0, 6).toUpperCase();

        Payment payment = new Payment();
        payment.setFee(fee);
        payment.setAmount(req.amount());
        payment.setPaymentMethod(studentSelfDemo ? PaymentMethod.DEMO_ONLINE : req.paymentMethod());
        payment.setDemoPayment(isDemo);
        payment.setReceiptNumber("TXR-" + datePart + "-" + randPart);
        payment.setTransactionRef((isDemo ? "DEMO-" : "REF-") + randPart);
        payment.setNotes(req.notes() != null && !req.notes().isBlank()
                ? req.notes().trim()
                : (isDemo ? "Simulated demo payment — no real bank transaction occurred." : "Recorded by transport admin."));
        payment.setRecordedBy(recorder);
        payment.setPaidAt(LocalDateTime.now());
        payment = paymentRepository.save(payment);

        fee.setPaidAmount(fee.getPaidAmount().add(req.amount()));
        fee.recalculate();
        feeRepository.save(fee);

        return mapper.toPaymentDto(payment);
    }

    private Student getStudentByEmail(String email) {
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        return studentRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found."));
    }
}
