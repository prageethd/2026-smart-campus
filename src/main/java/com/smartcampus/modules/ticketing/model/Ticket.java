package com.smartcampus.modules.ticketing.model;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Ticket - MongoDB document for incident tickets.
 * Users submit tickets for campus issues (e.g. broken projector, facility problem).
 * Each ticket goes through: OPEN → IN_PROGRESS → RESOLVED → CLOSED
 * Admin can also set REJECTED with a reason.
 */
@Document(collection = "tickets")
public class Ticket {

    @Id
    private String id;

    @NotBlank(message = "Title is required")
    private String title;

    @NotBlank(message = "Description is required")
    private String description;

    // Category: TECHNICAL, MAINTENANCE, ADMIN, FACILITY, SAFETY
    @NotBlank(message = "Category is required")
    private String category;

    // Priority: LOW, MEDIUM, HIGH, CRITICAL
    @NotNull(message = "Priority is required")
    private String priority;

    // Ticket workflow status
    private String status = "OPEN"; // OPEN, IN_PROGRESS, RESOLVED, CLOSED, REJECTED

    private String location;    // room or resource location
    private String resourceId;  // optional linked resource ID

    // Who submitted the ticket
    private String submittedBy;
    private String submittedByName;
    private String contactEmail;
    private String contactPhone;

    // Technician or staff assigned to handle this ticket
    private String assignedTo;
    private String assignedToName;

    // Notes added when resolving or rejecting
    private String resolutionNotes;
    private String rejectionReason;

    // Up to 3 image filenames (evidence photos stored on disk)
    private List<String> attachments = new ArrayList<>();

    // Comments from users, staff, or technicians
    private List<TicketComment> comments = new ArrayList<>();

    // SLA timestamps — used to calculate time-to-first-response and time-to-resolution
    private LocalDateTime createdAt = LocalDateTime.now();
    private LocalDateTime firstResponseAt;  // set when first staff/tech action happens
    private LocalDateTime resolvedAt;       // set when status moves to RESOLVED
    private LocalDateTime closedAt;         // set when status moves to CLOSED
    private LocalDateTime updatedAt = LocalDateTime.now();

    public Ticket() {}

    // Getters and Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getPriority() { return priority; }
    public void setPriority(String priority) { this.priority = priority; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
    public String getResourceId() { return resourceId; }
    public void setResourceId(String resourceId) { this.resourceId = resourceId; }
    public String getSubmittedBy() { return submittedBy; }
    public void setSubmittedBy(String submittedBy) { this.submittedBy = submittedBy; }
    public String getSubmittedByName() { return submittedByName; }
    public void setSubmittedByName(String submittedByName) { this.submittedByName = submittedByName; }
    public String getContactEmail() { return contactEmail; }
    public void setContactEmail(String contactEmail) { this.contactEmail = contactEmail; }
    public String getContactPhone() { return contactPhone; }
    public void setContactPhone(String contactPhone) { this.contactPhone = contactPhone; }
    public String getAssignedTo() { return assignedTo; }
    public void setAssignedTo(String assignedTo) { this.assignedTo = assignedTo; }
    public String getAssignedToName() { return assignedToName; }
    public void setAssignedToName(String assignedToName) { this.assignedToName = assignedToName; }
    public String getResolutionNotes() { return resolutionNotes; }
    public void setResolutionNotes(String resolutionNotes) { this.resolutionNotes = resolutionNotes; }
    public String getRejectionReason() { return rejectionReason; }
    public void setRejectionReason(String rejectionReason) { this.rejectionReason = rejectionReason; }
    public List<String> getAttachments() { return attachments; }
    public void setAttachments(List<String> attachments) { this.attachments = attachments; }
    public List<TicketComment> getComments() { return comments; }
    public void setComments(List<TicketComment> comments) { this.comments = comments; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getFirstResponseAt() { return firstResponseAt; }
    public void setFirstResponseAt(LocalDateTime firstResponseAt) { this.firstResponseAt = firstResponseAt; }
    public LocalDateTime getResolvedAt() { return resolvedAt; }
    public void setResolvedAt(LocalDateTime resolvedAt) { this.resolvedAt = resolvedAt; }
    public LocalDateTime getClosedAt() { return closedAt; }
    public void setClosedAt(LocalDateTime closedAt) { this.closedAt = closedAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
