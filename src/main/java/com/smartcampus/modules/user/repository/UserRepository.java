package com.smartcampus.modules.user.repository;

import com.smartcampus.modules.user.model.User;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends MongoRepository<User, String> {
    Optional<User> findByEmail(String email);
    Optional<User> findByEmailIgnoreCase(String email);
    Optional<User> findByStudentId(String studentId);
    Optional<User> findByStaffId(String staffId);
    Optional<User> findByAdminId(String adminId);
    Optional<User> findByTechnicianId(String technicianId);
    List<User> findByRole(String role);
}
