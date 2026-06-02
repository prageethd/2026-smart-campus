package com.smartcampus.modules.user.service;

import com.smartcampus.modules.user.model.User;
import com.smartcampus.modules.user.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.security.crypto.password.PasswordEncoder;
import com.smartcampus.modules.notification.service.NotificationService;

import java.util.List;
import java.util.Optional;

@Service
public class UserService {
    
    private static final Logger logger = LoggerFactory.getLogger(UserService.class);

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private NotificationService notificationService;

    public User registerUser(User user) {
        logger.info("Attempting to register user with email: {}", user.getEmail());
        
        // 0. Password Confirmation Check
        if (user.getConfirmPassword() != null && !user.getConfirmPassword().isEmpty()) {
            if (!user.getPassword().equals(user.getConfirmPassword())) {
                logger.warn("Registration failed: Passwords do not match for email {}", user.getEmail());
                throw new RuntimeException("Passwords do not match. Please try again.");
            }
        }
        
        // 1. Check for unique Email (Case-Insensitive)
        if (userRepository.findByEmailIgnoreCase(user.getEmail()).isPresent()) {
            logger.warn("Registration failed: Email {} already exists", user.getEmail());
            throw new RuntimeException("This email address is already registered.");
        }

        // 2. Check for unique Student ID (if applicable)
        if ("STUDENT".equals(user.getRole()) && user.getStudentId() != null && !user.getStudentId().isEmpty()) {
            if (userRepository.findByStudentId(user.getStudentId()).isPresent()) {
                logger.warn("Registration failed: Student ID {} already exists", user.getStudentId());
                throw new RuntimeException("This Student ID is already registered to another account.");
            }
        }

        // 3. Check for unique Staff ID (if applicable)
        if ("STAFF".equals(user.getRole()) && user.getStaffId() != null && !user.getStaffId().isEmpty()) {
            if (userRepository.findByStaffId(user.getStaffId()).isPresent()) {
                logger.warn("Registration failed: Staff ID {} already exists", user.getStaffId());
                throw new RuntimeException("This Staff ID is already registered to another account.");
            }
        }

        // 4. Check for unique Admin ID (if applicable)
        if (("ADMIN".equals(user.getRole()) || "SUPER_ADMIN".equals(user.getRole())) && user.getAdminId() != null && !user.getAdminId().isEmpty()) {
            if (userRepository.findByAdminId(user.getAdminId()).isPresent()) {
                logger.warn("Registration failed: Admin ID {} already exists", user.getAdminId());
                throw new RuntimeException("This Admin ID is already registered to another account.");
            }
        }

        // 5. Check for unique Technician ID (if applicable)
        if ("TECHNICIAN".equals(user.getRole()) && user.getTechnicianId() != null && !user.getTechnicianId().isEmpty()) {
            if (userRepository.findByTechnicianId(user.getTechnicianId()).isPresent()) {
                logger.warn("Registration failed: Technician ID {} already exists", user.getTechnicianId());
                throw new RuntimeException("This Technician ID is already registered to another account.");
            }
        }

        user.setPassword(passwordEncoder.encode(user.getPassword()));
        User saved = userRepository.save(user);
        
        // Notify Admins
        notificationService.broadcastToAdmins("New User Registration", 
            "A new user (" + saved.getRole() + ") " + saved.getFirstName() + " " + saved.getLastName() + " has registered.", "INFO");
            
        logger.info("User registered successfully: {}", saved.getId());
        return saved;
    }

    public Optional<User> login(String email, String password, String adminId, String technicianId) {
        logger.info("Login attempt for email (case-insensitive): {}", email);
        Optional<User> userOpt = userRepository.findByEmailIgnoreCase(email);
        
        if (userOpt.isPresent() && passwordEncoder.matches(password, userOpt.get().getPassword())) {
            User user = userOpt.get();
            
            // If it's an admin login, verify the Admin ID
            if (("ADMIN".equals(user.getRole()) || "SUPER_ADMIN".equals(user.getRole())) && adminId != null) {
                if (!adminId.equals(user.getAdminId())) {
                    logger.warn("Login failed: Admin ID mismatch for email {}", email);
                    return Optional.empty();
                }
            }
            
            // If it's a technician login, verify the Technician ID
            if ("TECHNICIAN".equals(user.getRole()) && technicianId != null) {
                if (!technicianId.equals(user.getTechnicianId())) {
                    logger.warn("Login failed: Technician ID mismatch for email {}", email);
                    return Optional.empty();
                }
            }

            logger.info("Login successful for email: {}", email);
            return userOpt;
        }
        logger.warn("Login failed for email: {}", email);
        return Optional.empty();
    }

    public Optional<User> findByEmail(String email) {
        return userRepository.findByEmailIgnoreCase(email);
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public List<User> getTechnicians() {
        return userRepository.findByRole("TECHNICIAN");
    }

    public User registerTechnician(User user) {
        logger.info("Admin registering technician: {}", user.getEmail());
        user.setRole("TECHNICIAN");

        if (userRepository.findByEmailIgnoreCase(user.getEmail()).isPresent())
            throw new RuntimeException("This email address is already registered.");

        if (user.getTechnicianId() != null && !user.getTechnicianId().isEmpty()) {
            if (userRepository.findByTechnicianId(user.getTechnicianId()).isPresent())
                throw new RuntimeException("This Technician ID is already registered.");
        } else {
            user.setTechnicianId(generateNextTechnicianId());
        }

        user.setPassword(passwordEncoder.encode(user.getPassword()));
        User saved = userRepository.save(user);
        logger.info("Technician registered: {} ({})", saved.getId(), saved.getTechnicianId());
        return saved;
    }

    public String generateNextTechnicianId() {
        List<User> techs = userRepository.findByRole("TECHNICIAN");
        int next = techs.stream()
            .map(User::getTechnicianId)
            .filter(id -> id != null && id.matches("^TEC2026-\\d+$"))
            .mapToInt(id -> Integer.parseInt(id.split("-")[1]))
            .max().orElse(0) + 1;
        return String.format("TEC2026-%03d", next);
    }

    public void deleteUser(String userId) {
        logger.info("Executing account deletion for userId: {}", userId);
        userRepository.deleteById(userId);
    }

    public User updateUser(String id, User details) {
        logger.info("Updating profile for userId: {}", id);
        
        return userRepository.findById(id).map(user -> {
            if (details.getFirstName() != null) user.setFirstName(details.getFirstName());
            if (details.getLastName() != null) user.setLastName(details.getLastName());
            if (details.getRole() != null) user.setRole(details.getRole());
            if (details.getContactNo() != null) user.setContactNo(details.getContactNo());
            if (details.getSpecialty() != null && !details.getSpecialty().trim().isEmpty())
                user.setSpecialty(details.getSpecialty());

            // update password only if provided
            if (details.getPassword() != null && !details.getPassword().trim().isEmpty()) {
                user.setPassword(passwordEncoder.encode(details.getPassword()));
            }

            // Role specific details
            if (details.getFaculty() != null) user.setFaculty(details.getFaculty());
            if (details.getDepartment() != null) user.setDepartment(details.getDepartment());
            if (details.getYear() != null) user.setYear(details.getYear());
            if (details.getSemester() != null) user.setSemester(details.getSemester());
            
            return userRepository.save(user);
        }).orElseThrow(() -> new RuntimeException("User not found with id: " + id));
    }
}
