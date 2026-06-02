package com.smartcampus.modules.user.controller;

import com.smartcampus.modules.user.model.User;
import com.smartcampus.modules.user.service.UserService;
import com.smartcampus.util.JwtUtil;
import com.smartcampus.modules.audit.service.LoginLogService;
import com.smartcampus.modules.notification.service.NotificationService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {
    private final UserService userService;
    private final com.smartcampus.modules.admin.service.AdministratorService administratorService;
    private final JwtUtil jwtUtil;
    private final LoginLogService loginLogService;
    private final NotificationService notificationService;

    @Autowired
    public AuthController(
            UserService userService, 
            com.smartcampus.modules.admin.service.AdministratorService administratorService,
            JwtUtil jwtUtil,
            LoginLogService loginLogService,
            NotificationService notificationService) {
        this.userService = userService;
        this.administratorService = administratorService;
        this.jwtUtil = jwtUtil;
        this.loginLogService = loginLogService;
        this.notificationService = notificationService;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> credentials, HttpServletRequest request) {
        String email = credentials.get("email");
        String password = credentials.get("password");
        String adminId = credentials.get("adminId");
        String technicianId = credentials.get("technicianId");

        if (password == null) {
            return ResponseEntity.badRequest().body("Security credentials required.");
        }

        // Branching Logic for Elite Administrative Access
        if (adminId != null && !adminId.trim().isEmpty()) {
            Optional<com.smartcampus.modules.admin.model.Administrator> adminOpt = administratorService.authenticate(adminId, password);
            if (adminOpt.isPresent()) {
                com.smartcampus.modules.admin.model.Administrator admin = adminOpt.get();
                
                // Conform to frontend expected role strings
                String sessionRole = "ADMIN";
                if ("Super Administrator".equalsIgnoreCase(admin.getRole())) {
                    sessionRole = "SUPER_ADMIN";
                }
                
                String token = jwtUtil.generateToken(admin.getEmail(), sessionRole);
                
                // Map Administrator to a session User for frontend compatibility
                User sessionUser = new User();
                sessionUser.setId(admin.getId());
                sessionUser.setFirstName(admin.getFirstName());
                sessionUser.setLastName(admin.getLastName());
                sessionUser.setEmail(admin.getEmail());
                
                sessionUser.setRole(sessionRole);
                sessionUser.setAdminId(admin.getAdminId());
                
                // Log successful login in elite audit trail
                loginLogService.logLogin(admin.getEmail(), "ELITE_ADMIN_GATEWAY", "SUCCESS", request);
                
                // Send real-time notification
                notificationService.sendNotification(admin.getId(), "Security Alert", "Successful administrative login detected.", "INFO");
                
                Map<String, Object> response = new HashMap<>();
                response.put("token", token);
                response.put("user", sessionUser);
                return ResponseEntity.ok(response);
            } else {
                loginLogService.logLogin(email != null ? email : adminId, "ELITE_ADMIN_GATEWAY", "FAILURE", "Invalid Security Credentials", request);
                return ResponseEntity.status(401).body("Governance entrance denied: Invalid Administrative ID or Security Code.");
            }
        }

        // Legacy/User login flow
        if (email == null) {
            return ResponseEntity.badRequest().body("Professional Email Address required.");
        }

        Optional<User> userOpt = userService.login(email, password, adminId, technicianId);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            String token = jwtUtil.generateToken(email, user.getRole() != null ? user.getRole().toUpperCase() : "MEMBER");
            
            // Log successful login
            loginLogService.logLogin(email, "STATION_INTERFACE", "SUCCESS", request);
            
            // Send real-time notification
            if ("TECHNICIAN".equals(user.getRole())) {
                notificationService.sendNotification(user.getId(), "Security Alert", "Successful technician gateway login detected.", "INFO");
            } else {
                notificationService.sendNotification(user.getId(), "Security Alert", "Successful login detected on your account.", "INFO");
            }
            
            Map<String, Object> response = new HashMap<>();
            response.put("token", token);
            response.put("user", user);
            
            return ResponseEntity.ok(response);
        } else {
            // Log failed login
            loginLogService.logLogin(email, "STATION_INTERFACE", "FAILURE", "Invalid Identity Credentials", request);
            return ResponseEntity.status(401).body("Authentication failed: Identity mismatch.");
        }
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody User user) {
        try {
            User registeredUser = userService.registerUser(user);
            return ResponseEntity.ok(registeredUser);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser() {
        org.springframework.security.core.Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || auth.getPrincipal() == null || auth.getPrincipal().equals("anonymousUser")) {
            return ResponseEntity.status(401).body("Not authenticated");
        }

        Object principal = auth.getPrincipal();
        String email = null;

        if (principal instanceof org.springframework.security.core.userdetails.UserDetails) {
            email = ((org.springframework.security.core.userdetails.UserDetails) principal).getUsername();
        } else if (principal instanceof String) {
            email = (String) principal;
        }

        if (email == null || email.equals("anonymousUser")) {
            return ResponseEntity.status(401).body("Not authenticated");
        }
        
        // Search Legacy/Member Registry
        Optional<User> userOpt = userService.findByEmail(email);
        if (userOpt.isPresent()) {
            return ResponseEntity.ok(userOpt.get());
        }

        // Search Elite Administrative Registry (New Session Recovery Guard)
        // Ensure case-insensitive or robust lookup if needed (repository should handle it usually)
        Optional<com.smartcampus.modules.admin.model.Administrator> adminOpt = administratorService.findByEmail(email);
        if (adminOpt.isPresent()) {
            com.smartcampus.modules.admin.model.Administrator admin = adminOpt.get();
            User sessionUser = new User();
            sessionUser.setId(admin.getId());
            sessionUser.setFirstName(admin.getFirstName());
            sessionUser.setLastName(admin.getLastName());
            sessionUser.setEmail(admin.getEmail());
            
            String sessionRole = "ADMIN";
            if ("Super Administrator".equalsIgnoreCase(admin.getRole())) {
                sessionRole = "SUPER_ADMIN";
            }
            sessionUser.setRole(sessionRole);
            sessionUser.setAdminId(admin.getAdminId());
            return ResponseEntity.ok(sessionUser);
        }
        
        // Log the failure to help detect registry mismatches
        System.err.println("Session Recovery Failure: Identity " + email + " not found in user or admin registries.");
        return ResponseEntity.status(404).body("Identity trace lost in SCOH Nexus.");
    }
}
