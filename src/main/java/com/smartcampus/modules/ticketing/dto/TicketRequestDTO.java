package com.smartcampus.modules.ticketing.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

/**
 * TicketRequestDTO - data sent by the user when creating a new ticket.
 * Title, description, category, and priority are required.
 * Location, contact details are optional.
 */
public class TicketRequestDTO {

    @NotBlank(message = "Title is required")
    private String title;

    @NotBlank(message = "Description is required")
    private String description;

    // TECHNICAL, MAINTENANCE, FACILITY, SAFETY, ADMIN
    @NotBlank(message = "Category is required")
    private String category;

    // LOW, MEDIUM, HIGH, CRITICAL
    @NotBlank(message = "Priority is required")
    private String priority;

    private String location;      // e.g. "Room 402, AI Lab"
    private String resourceId;    // optional linked resource
    private String contactEmail;
    private String contactPhone;

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getPriority() { return priority; }
    public void setPriority(String priority) { this.priority = priority; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
    public String getResourceId() { return resourceId; }
    public void setResourceId(String resourceId) { this.resourceId = resourceId; }
    public String getContactEmail() { return contactEmail; }
    public void setContactEmail(String contactEmail) { this.contactEmail = contactEmail; }
    public String getContactPhone() { return contactPhone; }
    public void setContactPhone(String contactPhone) { this.contactPhone = contactPhone; }
}
