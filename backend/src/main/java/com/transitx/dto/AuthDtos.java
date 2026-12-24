package com.transitx.dto;

import com.transitx.entity.Role;
import jakarta.validation.constraints.*;

public final class AuthDtos {
    private AuthDtos() {}

    public record LoginRequest(
            @NotBlank(message = "Email is required") @Email(message = "Enter a valid email address") String email,
            @NotBlank(message = "Password is required") String password
    ) {}

    public record RegisterStudentRequest(
            @NotBlank(message = "Full name is required") @Size(min = 2, max = 120) String fullName,
            @NotBlank(message = "Email is required") @Email(message = "Enter a valid email address") String email,
            @NotBlank(message = "Password is required") @Size(min = 6, max = 100, message = "Password must be at least 6 characters") String password,
            @NotBlank(message = "Phone number is required") @Size(min = 7, max = 20) String phone,
            @NotBlank(message = "Register number is required") @Size(max = 40) String registerNumber,
            @NotBlank(message = "Department is required") @Size(max = 80) String department,
            @NotNull(message = "Year of study is required") @Min(1) @Max(6) Integer yearOfStudy,
            @Size(max = 255) String address,
            @Size(max = 20) String guardianPhone
    ) {}

    public record ForgotPasswordRequest(
            @NotBlank(message = "Email is required") @Email(message = "Enter a valid email address") String email
    ) {}

    public record ResetPasswordRequest(
            @NotBlank(message = "Reset token is required") String token,
            @NotBlank(message = "New password is required") @Size(min = 6, max = 100, message = "Password must be at least 6 characters") String newPassword
    ) {}

    public record UserInfo(
            Long id,
            Long profileId,
            String email,
            String fullName,
            String phone,
            Role role,
            String identifier
    ) {}

    public record AuthResponse(
            String token,
            UserInfo user
    ) {}

    public record MessageResponse(
            String message,
            String resetToken
    ) {
        public MessageResponse(String message) {
            this(message, null);
        }
    }
}
