package com.smartcampus.modules.booking.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;

// DTO that carries the data sent by the client when creating a new booking request
public class BookingRequestDTO {

    @NotBlank(message = "Resource ID is required")
    private String resourceId; // ID of the facility being requested (e.g. FAC-002)

    @NotBlank(message = "Resource name is required")
    private String resourceName; // Name of the facility, sent from frontend to avoid a separate lookup

    private String resourceCategory; // Optional category tag (LAB, STUDY, EVENT, etc.)
    private String resourceLocation;  // Optional location string shown in the booking card

    @NotBlank(message = "Purpose is required")
    private String purpose; // Why the user needs this resource — required for admin review

    @Min(value = 1, message = "Attendees must be at least 1")
    private Integer attendees; // Number of expected attendees, must be at least 1 if provided

    @NotNull(message = "Start time is required")
    private LocalDateTime startTime; // Booking start — validated against current time and conflicts

    @NotNull(message = "End time is required")
    private LocalDateTime endTime; // Booking end — must be strictly after startTime

    public BookingRequestDTO() {}

    public String getResourceId() { return resourceId; }
    public void setResourceId(String resourceId) { this.resourceId = resourceId; }

    public String getResourceName() { return resourceName; }
    public void setResourceName(String resourceName) { this.resourceName = resourceName; }

    public String getResourceCategory() { return resourceCategory; }
    public void setResourceCategory(String resourceCategory) { this.resourceCategory = resourceCategory; }

    public String getResourceLocation() { return resourceLocation; }
    public void setResourceLocation(String resourceLocation) { this.resourceLocation = resourceLocation; }

    public String getPurpose() { return purpose; }
    public void setPurpose(String purpose) { this.purpose = purpose; }

    public Integer getAttendees() { return attendees; }
    public void setAttendees(Integer attendees) { this.attendees = attendees; }

    public LocalDateTime getStartTime() { return startTime; }
    public void setStartTime(LocalDateTime startTime) { this.startTime = startTime; }

    public LocalDateTime getEndTime() { return endTime; }
    public void setEndTime(LocalDateTime endTime) { this.endTime = endTime; }
}
