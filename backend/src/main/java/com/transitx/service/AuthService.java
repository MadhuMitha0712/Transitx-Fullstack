package com.transitx.service;

import com.transitx.dto.AuthDtos.*;
import com.transitx.entity.*;
import com.transitx.exception.BadRequestException;
import com.transitx.exception.DuplicateResourceException;
import com.transitx.exception.ResourceNotFoundException;
import com.transitx.repository.*;
import com.transitx.security.JwtUtil;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final AdminRepository adminRepository;
    private final StudentRepository studentRepository;
    private final DriverRepository driverRepository;
    private final TransportStaffRepository staffRepository;
    private final PasswordResetTokenRepository resetTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtUtil jwtUtil;

    public AuthService(UserRepository userRepository,
                       AdminRepository adminRepository,
                       StudentRepository studentRepository,
                       DriverRepository driverRepository,
                       TransportStaffRepository staffRepository,
                       PasswordResetTokenRepository resetTokenRepository,
                       PasswordEncoder passwordEncoder,
                       AuthenticationManager authenticationManager,
                       JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.adminRepository = adminRepository;
        this.studentRepository = studentRepository;
        this.driverRepository = driverRepository;
        this.staffRepository = staffRepository;
        this.resetTokenRepository = resetTokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtUtil = jwtUtil;
    }

    public AuthResponse login(LoginRequest req) {
        String email = req.email().trim().toLowerCase();
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(email, req.password())
        );
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("User account not found."));
        String token = jwtUtil.generateToken(user.getId(), user.getEmail(), user.getRole().name());
        return new AuthResponse(token, buildUserInfo(user));
    }

    @Transactional
    public AuthResponse registerStudent(RegisterStudentRequest req) {
        String email = req.email().trim().toLowerCase();
        String regNo = req.registerNumber().trim().toUpperCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new DuplicateResourceException("An account with this email already exists.");
        }
        if (studentRepository.existsByRegisterNumberIgnoreCase(regNo)) {
            throw new DuplicateResourceException("A student with this register number already exists.");
        }

        User user = new User(email, passwordEncoder.encode(req.password()), req.fullName().trim(), req.phone().trim(), Role.STUDENT);
        user = userRepository.save(user);

        Student student = new Student(user, regNo, req.department().trim(), req.yearOfStudy(), req.address(), req.guardianPhone());
        student = studentRepository.save(student);

        String token = jwtUtil.generateToken(user.getId(), user.getEmail(), user.getRole().name());
        return new AuthResponse(token, new UserInfo(user.getId(), student.getId(), user.getEmail(), user.getFullName(), user.getPhone(), user.getRole(), regNo));
    }

    @Transactional
    public MessageResponse forgotPassword(ForgotPasswordRequest req) {
        User user = userRepository.findByEmailIgnoreCase(req.email().trim()).orElse(null);
        if (user == null) {
            return new MessageResponse("If an account exists for this email, a password reset link/token has been generated.");
        }
        String token = "TX-" + UUID.randomUUID().toString().replace("-", "").substring(0, 12).toUpperCase();
        PasswordResetToken resetToken = new PasswordResetToken(user, token, LocalDateTime.now().plusMinutes(30));
        resetTokenRepository.save(resetToken);
        // NOTE: In production, send this token via SMTP email. Returned here for academic demonstration.
        return new MessageResponse("Password reset token generated (valid for 30 minutes). In this demo environment, use the token below to reset your password.", token);
    }

    @Transactional
    public MessageResponse resetPassword(ResetPasswordRequest req) {
        PasswordResetToken prt = resetTokenRepository.findByToken(req.token().trim())
                .orElseThrow(() -> new BadRequestException("Invalid or expired password reset token."));
        if (prt.isUsed() || prt.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new BadRequestException("This reset token has already been used or has expired.");
        }
        User user = prt.getUser();
        user.setPasswordHash(passwordEncoder.encode(req.newPassword()));
        userRepository.save(user);
        prt.setUsed(true);
        resetTokenRepository.save(prt);
        return new MessageResponse("Your password has been reset successfully. You can now sign in.");
    }

    public UserInfo getCurrentUserInfo(String email) {
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        return buildUserInfo(user);
    }

    public User getUserByEmail(String email) {
        return userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
    }

    private UserInfo buildUserInfo(User user) {
        Long profileId = null;
        String identifier = user.getRole().name();
        switch (user.getRole()) {
            case ADMIN -> {
                Admin a = adminRepository.findByUserId(user.getId()).orElse(null);
                if (a != null) { profileId = a.getId(); identifier = a.getEmployeeId(); }
            }
            case STUDENT -> {
                Student s = studentRepository.findByUserId(user.getId()).orElse(null);
                if (s != null) { profileId = s.getId(); identifier = s.getRegisterNumber(); }
            }
            case DRIVER -> {
                Driver d = driverRepository.findByUserId(user.getId()).orElse(null);
                if (d != null) { profileId = d.getId(); identifier = d.getEmployeeId(); }
            }
            case STAFF -> {
                TransportStaff st = staffRepository.findByUserId(user.getId()).orElse(null);
                if (st != null) { profileId = st.getId(); identifier = st.getEmployeeId(); }
            }
        }
        return new UserInfo(user.getId(), profileId, user.getEmail(), user.getFullName(), user.getPhone(), user.getRole(), identifier);
    }
}
