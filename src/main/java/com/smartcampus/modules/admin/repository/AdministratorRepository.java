package com.smartcampus.modules.admin.repository;

import com.smartcampus.modules.admin.model.Administrator;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.Optional;

public interface AdministratorRepository extends MongoRepository<Administrator, String> {
    Optional<Administrator> findByAdminId(String adminId);
    Optional<Administrator> findByEmail(String email);
    Optional<Administrator> findByEmailIgnoreCase(String email);
    boolean existsByAdminId(String adminId);
    boolean existsByEmail(String email);
    boolean existsByEmailIgnoreCase(String email);
}
