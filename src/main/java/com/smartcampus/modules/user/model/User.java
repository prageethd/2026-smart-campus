package com.smartcampus.modules.user.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.Transient;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

@JsonIgnoreProperties(ignoreUnknown = true)
@Document(collection = "users")
public class User {
    @Id
    private String id;

    @NotBlank(message = "First name is required")
    private String firstName;

    @NotBlank(message = "Last name is required")
    private String lastName;

    @NotBlank(message = "Role is required")
    private String role = "STUDENT"; // STUDENT, STAFF, VISITOR, ADMIN, SUPER_ADMIN, TECHNICIAN

    // Student-specific fields (now optional at model level, validated in service/controller)
    @Indexed(unique = true, sparse = true)
    @Pattern(regexp = "^[A-Z]{2}\\d{8}$", message = "Invalid Student ID format (e.g., IT23760110)")
    private String studentId;
    private String year;
    private String semester;
    private String faculty;

    // Staff-specific fields
    @Indexed(unique = true, sparse = true)
    @Pattern(regexp = "^STF\\d{5}$", message = "Invalid Staff ID format (e.g., STF10234)")
    private String staffId;
    private String department;

    // Admin-specific fields
    @Indexed(unique = true, sparse = true)
    @Pattern(regexp = "^ADM2026-\\d{3,5}$", message = "Invalid Admin ID format (e.g., ADM2026-001)")
    private String adminId;

    // Technician-specific fields
    @Indexed(unique = true, sparse = true)
    @Pattern(regexp = "^TEC2026-\\d{3,5}$", message = "Invalid Technician ID format (e.g., TEC2026-001)")
    private String technicianId;
    private String specialty; // TECHNICAL, MAINTENANCE, FACILITY, SAFETY, ADMIN

    @NotBlank(message = "Contact number is required")
    @Pattern(regexp = "^\\+?\\d{10,15}$", message = "Invalid contact number format")
    private String contactNo;

    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;

    @NotBlank(message = "Password is required")
    @Size(min = 6, message = "Password must be at least 6 characters long")
    private String password;

    @Transient
    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    private String confirmPassword;

    public User() {}

    // Updated constructor
    public User(String firstName, String lastName, String role, String email, String password, String contactNo) {
        this.firstName = firstName;
        this.lastName = lastName;
        this.role = role;
        this.email = email;
        this.password = password;
        this.contactNo = contactNo;
    }

    // Getters and Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getFirstName() { return firstName; }
    public void setFirstName(String firstName) { this.firstName = firstName; }
    public String getLastName() { return lastName; }
    public void setLastName(String lastName) { this.lastName = lastName; }
    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
    public String getStudentId() { return studentId; }
    public void setStudentId(String studentId) { this.studentId = studentId; }
    public String getYear() { return year; }
    public void setYear(String year) { this.year = year; }
    public String getSemester() { return semester; }
    public void setSemester(String semester) { this.semester = semester; }
    public String getFaculty() { return faculty; }
    public void setFaculty(String faculty) { this.faculty = faculty; }
    public String getStaffId() { return staffId; }
    public void setStaffId(String staffId) { this.staffId = staffId; }
    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }
    public String getAdminId() { return adminId; }
    public void setAdminId(String adminId) { this.adminId = adminId; }
    public String getTechnicianId() { return technicianId; }
    public void setTechnicianId(String technicianId) { this.technicianId = technicianId; }
    public String getSpecialty() { return specialty; }
    public void setSpecialty(String specialty) { this.specialty = specialty; }
    public String getContactNo() { return contactNo; }
    public void setContactNo(String contactNo) { this.contactNo = contactNo; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public String getConfirmPassword() { return confirmPassword; }
    public void setConfirmPassword(String confirmPassword) { this.confirmPassword = confirmPassword; }
}
