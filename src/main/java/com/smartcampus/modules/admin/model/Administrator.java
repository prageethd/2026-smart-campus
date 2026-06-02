package com.smartcampus.modules.admin.model;

import jakarta.validation.constraints.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDateTime;

@Document(collection = "administrators")
public class Administrator {
    @Id
    private String id;

    @Indexed(unique = true)
    @NotBlank(message = "Administrative ID is required")
    @Pattern(regexp = "^ADM-2026-\\d{4}$", message = "Administrative ID must follow the Nexus sequence (ADM-2026-XXXX)")
    private String adminId;

    @NotBlank(message = "First name is required")
    @Size(min = 2, max = 50, message = "First name must be between 2 and 50 characters")
    private String firstName;

    @NotBlank(message = "Last name is required")
    @Size(min = 2, max = 50, message = "Last name must be between 2 and 50 characters")
    private String lastName;

    @NotBlank(message = "Administrative Email is required")
    @Email(message = "Invalid Administrative Email format")
    @Indexed(unique = true)
    private String email;

    @NotBlank(message = "Security Credentials required")
    @Size(min = 8, message = "Initial Security Code must be at least 8 characters for platform integrity")
    private String password;
    private String role;
    private String status = "Offline";
    private String lastActive = "Registry Only";
    private LocalDateTime createdAt = LocalDateTime.now();

    public Administrator() {}

    public Administrator(String adminId, String firstName, String lastName, String email, String password, String role) {
        this.adminId = adminId;
        this.firstName = firstName;
        this.lastName = lastName;
        this.email = email;
        this.password = password;
        this.role = role;
    }

    // Getters and Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getAdminId() { return adminId; }
    public void setAdminId(String adminId) { this.adminId = adminId; }
    public String getFirstName() { return firstName; }
    public void setFirstName(String firstName) { this.firstName = firstName; }
    public String getLastName() { return lastName; }
    public void setLastName(String lastName) { this.lastName = lastName; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getLastActive() { return lastActive; }
    public void setLastActive(String lastActive) { this.lastActive = lastActive; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
