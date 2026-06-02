package com.smartcampus.modules.ticketing.dto;

import jakarta.validation.constraints.NotBlank;

/**
 * TicketStatusUpdateDTO - sent when a technician or admin updates ticket status.
 * Resolution notes are required when resolving.
 * Rejection reason is required when rejecting.
 */
public class TicketStatusUpdateDTO {

    @NotBlank(message = "Status is required")
    private String status;

    private String resolutionNotes;  // required if status = RESOLVED
    private String rejectionReason;  // required if status = REJECTED
    private String assignedTo;
    private String assignedToName;

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getResolutionNotes() { return resolutionNotes; }
    public void setResolutionNotes(String resolutionNotes) { this.resolutionNotes = resolutionNotes; }
    public String getRejectionReason() { return rejectionReason; }
    public void setRejectionReason(String rejectionReason) { this.rejectionReason = rejectionReason; }
    public String getAssignedTo() { return assignedTo; }
    public void setAssignedTo(String assignedTo) { this.assignedTo = assignedTo; }
    public String getAssignedToName() { return assignedToName; }
    public void setAssignedToName(String assignedToName) { this.assignedToName = assignedToName; }
}
