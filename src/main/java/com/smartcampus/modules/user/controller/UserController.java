package com.smartcampus.modules.user.controller;

import com.smartcampus.modules.user.model.User;
import com.smartcampus.modules.user.service.UserService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "*")
public class UserController {
    
    private static final Logger logger = LoggerFactory.getLogger(UserController.class);

    @Autowired
    private UserService userService;

    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@Valid @RequestBody User user) {
        logger.info("Registering new user: {} (Role: {})", user.getEmail(), user.getRole());
        
        User savedUser = userService.registerUser(user);
        return ResponseEntity.ok(savedUser);
    }

    @GetMapping
    public ResponseEntity<List<User>> getAllUsers() {
        logger.info("Fetching all users");
        return ResponseEntity.ok(userService.getAllUsers());
    }

    @GetMapping("/technicians")
    public ResponseEntity<List<User>> getTechnicians() {
        logger.info("Fetching all technicians");
        return ResponseEntity.ok(userService.getTechnicians());
    }

    @GetMapping("/technicians/next-id")
    public ResponseEntity<String> getNextTechnicianId() {
        return ResponseEntity.ok(userService.generateNextTechnicianId());
    }

    @PostMapping("/technicians")
    public ResponseEntity<?> registerTechnician(@RequestBody User user) {
        logger.info("Admin registering new technician: {}", user.getEmail());
        try {
            User saved = userService.registerTechnician(user);
            return ResponseEntity.ok(saved);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable String id) {
        logger.info("Received request to delete account for userId: {}", id);
        userService.deleteUser(id);
        return ResponseEntity.ok("Account deleted successfully.");
    }

    @PutMapping("/{id}")
    public ResponseEntity<User> updateUser(@PathVariable String id, @RequestBody User details) {
        logger.info("Received request to update profile for userId: {}", id);
        return ResponseEntity.ok(userService.updateUser(id, details));
    }
}
