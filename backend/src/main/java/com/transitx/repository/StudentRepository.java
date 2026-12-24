package com.transitx.repository;

import com.transitx.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface StudentRepository extends JpaRepository<Student, Long> {
    Optional<Student> findByUserId(Long userId);
    Optional<Student> findByRegisterNumberIgnoreCase(String registerNumber);
    boolean existsByRegisterNumberIgnoreCase(String registerNumber);

    @Query("SELECT s FROM Student s WHERE " +
           "LOWER(s.user.fullName) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(s.registerNumber) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(s.department) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(s.user.email) LIKE LOWER(CONCAT('%', :q, '%'))")
    List<Student> search(@Param("q") String q);
}
