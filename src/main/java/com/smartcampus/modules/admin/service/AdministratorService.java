package com.smartcampus.modules.admin.service;

import com.smartcampus.modules.admin.model.Administrator;
import com.smartcampus.modules.admin.repository.AdministratorRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class AdministratorService {
    
    private static final Logger logger = LoggerFactory.getLogger(AdministratorService.class);

    @Autowired
    private AdministratorRepository administratorRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    public Administrator registerAdministrator(Administrator admin) {
        logger.info("Governance attempt: Registering new admin with ID: {}", admin.getAdminId());
        
        if (administratorRepository.existsByAdminId(admin.getAdminId())) {
            throw new RuntimeException("Administrative ID already registered in the Nexus.");
        }
        
        if (administratorRepository.existsByEmailIgnoreCase(admin.getEmail())) {
            throw new RuntimeException("Administrative Email already exists in the system.");
        }

        admin.setPassword(passwordEncoder.encode(admin.getPassword()));
        Administrator saved = administratorRepository.save(admin);
        logger.info("Governance success: Admin {} authorized with database ID: {}", saved.getAdminId(), saved.getId());
        return saved;
    }

    public List<Administrator> getAllAdministrators() {
        return administratorRepository.findAll();
    }

    public String generateNextAdminId() {
        long count = administratorRepository.count();
        return String.format("ADM-2026-%04d", count + 1);
    }

    public void revokeAccess(String id) {
        logger.warn("Governance alert: Revoking administrative access for ID: {}", id);
        administratorRepository.deleteById(id);
    }

    public Administrator updateAdministrator(String id, Administrator adminDetails) {
        logger.info("Governance modification: Updating administrator registration for ID: {}", id);
        return administratorRepository.findById(id).map(existing -> {
            existing.setFirstName(adminDetails.getFirstName());
            existing.setLastName(adminDetails.getLastName());
            existing.setEmail(adminDetails.getEmail());
            existing.setRole(adminDetails.getRole());
            
            if (adminDetails.getPassword() != null && !adminDetails.getPassword().trim().isEmpty()) {
                logger.info("Security update: Administrative credentials being re-hashed.");
                existing.setPassword(passwordEncoder.encode(adminDetails.getPassword()));
            }
            
            return administratorRepository.save(existing);
        }).orElseThrow(() -> new RuntimeException("Administrative identity not found: Registry error."));
    }

    public Optional<Administrator> authenticate(String adminId, String password) {
        logger.info("Governance entrance attempt: Authenticating Administrative ID: {}", adminId);
        Optional<Administrator> adminOpt = administratorRepository.findByAdminId(adminId);
        
        if (adminOpt.isPresent() && passwordEncoder.matches(password, adminOpt.get().getPassword())) {
            logger.info("Governance entrance success: Administrator {} authenticated.", adminId);
            return adminOpt;
        }
        
        logger.warn("Governance entrance denial: Authentication failed for ID: {}", adminId);
        return Optional.empty();
    }

    public Optional<Administrator> findByEmail(String email) {
        logger.info("Governance inquiry: Searching for administrator by email (case-insensitive): {}", email);
        return administratorRepository.findByEmailIgnoreCase(email);
    }
}
