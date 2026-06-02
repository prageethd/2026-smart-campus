package com.smartcampus.modules.booking.model;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

// MongoDB document that represents a single facility booking request in the system
@Document(collection = "bookings")
public class Booking {

    @Id
    private String id; // Auto-generated MongoDB ObjectId used as the unique booking identifier

    @NotBlank(message = "Resource ID is required")
    private String resourceId; // Identifies which facility or asset is being booked (e.g. FAC-001)

    @NotBlank(message = "Resource name is required")
    private String resourceName; // Human-readable name of the resource, stored for display without extra lookups

    private String resourceCategory; // Category of the resource (e.g. LAB, STUDY, EVENT)
    private String resourceLocation;  // Physical location of the resource on campus

    @NotBlank(message = "User ID is required")
    private String userId; // MongoDB ID of the user who made this booking

    private String userName;  // Full name of the user, stored at booking time to avoid join queries
    private String userEmail; // Email of the user, used for notifications and display

    @NotBlank(message = "Purpose is required")
    private String purpose; // Reason the user needs the resource (e.g. "Group project meeting")

    private Integer attendees; // Expected number of people attending — optional but useful for capacity checks

    @NotNull(message = "Start time is required")
    private LocalDateTime startTime; // When the booking begins — used in conflict detection queries

    @NotNull(message = "End time is required")
    private LocalDateTime endTime; // When the booking ends — must be strictly after startTime

    // Default status is PENDING so every new booking enters the approval workflow automatically
    private BookingStatus status = BookingStatus.PENDING;

    private String rejectionReason; // Admin-provided reason when a booking is rejected, shown to the user

    private LocalDateTime createdAt = LocalDateTime.now(); // Timestamp when the booking record was first created
    private LocalDateTime updatedAt = LocalDateTime.now(); // Timestamp updated whenever the booking status changes

    public Booking() {}

    // Getters and Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getResourceId() { return resourceId; }
    public void setResourceId(String resourceId) { this.resourceId = resourceId; }

    public String getResourceName() { return resourceName; }
    public void setResourceName(String resourceName) { this.resourceName = resourceName; }

    public String getResourceCategory() { return resourceCategory; }
    public void setResourceCategory(String resourceCategory) { this.resourceCategory = resourceCategory; }

    public String getResourceLocation() { return resourceLocation; }
    public void setResourceLocation(String resourceLocation) { this.resourceLocation = resourceLocation; }

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }

    public String getUserName() { return userName; }
    public void setUserName(String userName) { this.userName = userName; }

    public String getUserEmail() { return userEmail; }
    public void setUserEmail(String userEmail) { this.userEmail = userEmail; }

    public String getPurpose() { return purpose; }
    public void setPurpose(String purpose) { this.purpose = purpose; }

    public Integer getAttendees() { return attendees; }
    public void setAttendees(Integer attendees) { this.attendees = attendees; }

    public LocalDateTime getStartTime() { return startTime; }
    public void setStartTime(LocalDateTime startTime) { this.startTime = startTime; }

    public LocalDateTime getEndTime() { return endTime; }
    public void setEndTime(LocalDateTime endTime) { this.endTime = endTime; }

    public BookingStatus getStatus() { return status; }
    public void setStatus(BookingStatus status) { this.status = status; }

    public String getRejectionReason() { return rejectionReason; }
    public void setRejectionReason(String rejectionReason) { this.rejectionReason = rejectionReason; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
