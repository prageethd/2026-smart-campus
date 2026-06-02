package com.smartcampus.modules.ticketing.service;

import com.smartcampus.modules.ticketing.dto.CommentRequestDTO;
import com.smartcampus.modules.ticketing.dto.TicketRequestDTO;
import com.smartcampus.modules.ticketing.dto.TicketStatusUpdateDTO;
import com.smartcampus.modules.ticketing.model.Ticket;
import com.smartcampus.modules.ticketing.model.TicketComment;
import com.smartcampus.modules.ticketing.repository.TicketRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import com.smartcampus.modules.notification.service.NotificationService;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * TicketService - core business logic for the incident ticketing module.
 * Handles: ticket creation, status workflow, attachment uploads,
 * technician assignment, comments, and SLA metrics.
 */
@Service
public class TicketService {

    private static final Logger logger = LoggerFactory.getLogger(TicketService.class);

    // Folder where uploaded images are saved on disk
    private static final String UPLOAD_DIR = "uploads/tickets/";

    // Only image types are accepted as attachments
    private static final List<String> ALLOWED_TYPES = List.of("image/jpeg", "image/png", "image/gif", "image/webp");

    // Max 5MB per image
    private static final long MAX_FILE_SIZE = 5 * 1024 * 1024;

    @Autowired
    private TicketRepository ticketRepository;

    @Autowired
    private NotificationService notificationService;

    /**
     * Create a new incident ticket.
     * Status starts as OPEN. Timestamps are set here.
     */
    public Ticket createTicket(TicketRequestDTO dto, String userId, String userName) {
        Ticket ticket = new Ticket();
        ticket.setTitle(dto.getTitle());
        ticket.setDescription(dto.getDescription());
        ticket.setCategory(dto.getCategory());
        ticket.setPriority(dto.getPriority());
        ticket.setLocation(dto.getLocation());
        ticket.setResourceId(dto.getResourceId());
        ticket.setContactEmail(dto.getContactEmail());
        ticket.setContactPhone(dto.getContactPhone());
        ticket.setSubmittedBy(userId);
        ticket.setSubmittedByName(userName);
        ticket.setStatus("OPEN");
        ticket.setCreatedAt(LocalDateTime.now());
        ticket.setUpdatedAt(LocalDateTime.now());
        Ticket saved = ticketRepository.save(ticket);
        
        // Notify Admins
        notificationService.broadcastToAdmins("New Incident Ticket", 
            "A new ticket #" + saved.getId() + " was submitted by " + saved.getSubmittedByName(), "INFO");
            
        logger.info("Ticket created: {} by user: {}", saved.getId(), userId);
        return saved;
    }

    // Return all tickets (admin use)
    public List<Ticket> getAllTickets() {
        return ticketRepository.findAll();
    }

    // Find a single ticket by ID, throw if not found
    public Ticket getTicketById(String id) {
        return ticketRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Ticket not found: " + id));
    }

    // Get tickets submitted by a specific user
    public List<Ticket> getMyTickets(String userId) {
        return ticketRepository.findBySubmittedBy(userId);
    }

    // Get tickets assigned to a specific technician
    public List<Ticket> getAssignedTickets(String technicianId) {
        return ticketRepository.findByAssignedTo(technicianId);
    }

    public List<Ticket> getTicketsByStatus(String status) {
        return ticketRepository.findByStatus(status);
    }

    /**
     * Update ticket status.
     * Enforces the allowed workflow transitions per role.
     * Sets SLA timestamps (firstResponseAt, resolvedAt, closedAt) automatically.
     * Resolution notes required for RESOLVED; rejection reason required for REJECTED.
     */
    public Ticket updateTicketStatus(String id, TicketStatusUpdateDTO dto, String actorId, String actorRole) {
        Ticket ticket = getTicketById(id);
        String current = ticket.getStatus();
        String newStatus = dto.getStatus().toUpperCase();

        // CLOSED and REJECTED are terminal — only admin can change them
        if ("CLOSED".equals(current) || "REJECTED".equals(current)) {
            boolean isAdmin = "ADMIN".equals(actorRole) || "SUPER_ADMIN".equals(actorRole);
            if (!isAdmin) {
                throw new RuntimeException("Ticket is " + current + " and cannot be updated.");
            }
        }

        validateStatusTransition(current, newStatus, actorRole);

        // Resolution notes are mandatory when resolving
        if ("RESOLVED".equals(newStatus)) {
            if (dto.getResolutionNotes() == null || dto.getResolutionNotes().isBlank()) {
                throw new RuntimeException("Resolution notes are required when resolving a ticket.");
            }
        }

        // SLA: record first response time when ticket moves out of OPEN
        if ("OPEN".equals(current) && ticket.getFirstResponseAt() == null) {
            ticket.setFirstResponseAt(LocalDateTime.now());
        }

        ticket.setStatus(newStatus);
        ticket.setUpdatedAt(LocalDateTime.now());

        if (dto.getResolutionNotes() != null && !dto.getResolutionNotes().isBlank()) {
            ticket.setResolutionNotes(dto.getResolutionNotes());
        }

        // Rejection reason is mandatory when rejecting
        if ("REJECTED".equals(newStatus)) {
            if (dto.getRejectionReason() == null || dto.getRejectionReason().isBlank()) {
                throw new RuntimeException("Rejection reason is required when rejecting a ticket.");
            }
            ticket.setRejectionReason(dto.getRejectionReason());
        }

        // SLA: record resolution and close timestamps
        if ("RESOLVED".equals(newStatus) && ticket.getResolvedAt() == null) {
            ticket.setResolvedAt(LocalDateTime.now());
        }
        if ("CLOSED".equals(newStatus) && ticket.getClosedAt() == null) {
            ticket.setClosedAt(LocalDateTime.now());
        }

        if (dto.getAssignedTo() != null && !dto.getAssignedTo().isBlank()) {
            ticket.setAssignedTo(dto.getAssignedTo());
            ticket.setAssignedToName(dto.getAssignedToName());
            
            // Notify new technician
            notificationService.sendNotification(dto.getAssignedTo(), "Ticket Assigned", 
                "Ticket #" + id + " has been assigned to you: " + ticket.getTitle(), "INFO");
        }

        Ticket saved = ticketRepository.save(ticket);
        
        // Notify owner of status update
        String statusMsg = "Ticket #" + id + " status updated to " + newStatus;
        if ("RESOLVED".equals(newStatus)) statusMsg = "Your ticket #" + id + " has been resolved.";
        if ("REJECTED".equals(newStatus)) statusMsg = "Your ticket #" + id + " was rejected: " + dto.getRejectionReason();
        
        notificationService.sendNotification(ticket.getSubmittedBy(), "Ticket Update", statusMsg, 
            "REJECTED".equals(newStatus) ? "WARNING" : "SUCCESS");

        return saved;
    }

    /**
     * Assign a ticket to a technician or staff member.
     * If ticket is OPEN, it automatically moves to IN_PROGRESS
     * and firstResponseAt is recorded (SLA timer starts).
     */
    public Ticket assignTicket(String id, String technicianId, String technicianName) {
        Ticket ticket = getTicketById(id);
        ticket.setAssignedTo(technicianId);
        ticket.setAssignedToName(technicianName);
        if ("OPEN".equals(ticket.getStatus())) {
            ticket.setStatus("IN_PROGRESS");
            if (ticket.getFirstResponseAt() == null) {
                ticket.setFirstResponseAt(LocalDateTime.now()); // SLA: first response
            }
        }
        ticket.setUpdatedAt(LocalDateTime.now());
        Ticket saved = ticketRepository.save(ticket);
        
        // Notify technician
        notificationService.sendNotification(technicianId, "New Assignment", 
            "Ticket #" + id + " has been assigned to you.", "INFO");
            
        // Notify owner
        notificationService.sendNotification(ticket.getSubmittedBy(), "Technician Assigned", 
            technicianName + " has been assigned to your ticket #" + id, "SUCCESS");

        return saved;
    }

    /**
     * Delete a ticket.
     * Only the ticket owner can delete, and only if status is OPEN.
     * Admin can delete any ticket regardless of status.
     */
    public void deleteTicket(String id, String userId, String userRole) {
        Ticket ticket = getTicketById(id);
        boolean isOwner = ticket.getSubmittedBy().equals(userId);
        boolean isAdmin = "ADMIN".equals(userRole) || "SUPER_ADMIN".equals(userRole);
        if (!isOwner && !isAdmin) {
            throw new RuntimeException("Access denied: You can only delete your own tickets.");
        }
        if (!isAdmin && !"OPEN".equals(ticket.getStatus())) {
            throw new RuntimeException("Cannot delete a ticket that is already in progress.");
        }
        ticketRepository.deleteById(id);
        logger.info("Ticket {} deleted by {}", id, userId);
    }

    /**
     * Upload image attachments to a ticket (max 3 total).
     * Only the ticket owner can add attachments.
     * Files are saved to disk with a UUID-based safe filename.
     * Allowed types: JPEG, PNG, GIF, WebP. Max size: 5MB each.
     */
    public Ticket addAttachments(String id, List<MultipartFile> files, String userId) throws IOException {
        Ticket ticket = getTicketById(id);

        // Only the ticket owner can attach files
        if (!ticket.getSubmittedBy().equals(userId)) {
            throw new RuntimeException("Access denied: Only the ticket owner can add attachments.");
        }

        int currentCount = ticket.getAttachments() != null ? ticket.getAttachments().size() : 0;
        if (currentCount + files.size() > 3) {
            throw new RuntimeException("Maximum 3 attachments allowed per ticket.");
        }

        // Create upload directory if it doesn't exist
        Path uploadPath = Paths.get(UPLOAD_DIR);
        if (!Files.exists(uploadPath)) {
            Files.createDirectories(uploadPath);
        }

        for (MultipartFile file : files) {
            String contentType = file.getContentType();
            if (contentType == null || !ALLOWED_TYPES.contains(contentType)) {
                throw new RuntimeException("Invalid file type. Only JPEG, PNG, GIF, and WebP images are allowed.");
            }
            if (file.getSize() > MAX_FILE_SIZE) {
                throw new RuntimeException("File too large. Maximum size is 5MB per image.");
            }
            // Generate a safe unique filename to avoid collisions
            String ext = contentType.split("/")[1];
            String safeFilename = "ticket_" + id + "_" + UUID.randomUUID() + "." + ext;
            Path dest = uploadPath.resolve(safeFilename);
            Files.copy(file.getInputStream(), dest, StandardCopyOption.REPLACE_EXISTING);
            ticket.getAttachments().add(safeFilename);
        }

        ticket.setUpdatedAt(LocalDateTime.now());
        return ticketRepository.save(ticket);
    }

    /**
     * Add a comment to a ticket.
     * Any authenticated user can comment.
     * If replyToCommentId is set, the comment is a reply — stores parent author name for display.
     * If a staff/tech comments on an OPEN ticket, firstResponseAt is recorded (SLA).
     */
    public Ticket addComment(String ticketId, CommentRequestDTO dto, String authorId, String authorName, String authorRole) {
        Ticket ticket = getTicketById(ticketId);
        TicketComment comment = new TicketComment(UUID.randomUUID().toString(), authorId, authorName, authorRole, dto.getContent());

        // Handle reply — find parent comment and store its author name
        if (dto.getReplyToCommentId() != null && !dto.getReplyToCommentId().isBlank()) {
            comment.setReplyToCommentId(dto.getReplyToCommentId());
            ticket.getComments().stream()
                .filter(c -> c.getCommentId().equals(dto.getReplyToCommentId()))
                .findFirst()
                .ifPresent(parent -> comment.setReplyToAuthorName(parent.getAuthorName()));
        }

        ticket.getComments().add(comment);
        ticket.setUpdatedAt(LocalDateTime.now());

        // SLA: first non-owner comment on an OPEN ticket counts as first response
        if ("OPEN".equals(ticket.getStatus()) && ticket.getFirstResponseAt() == null
                && !authorId.equals(ticket.getSubmittedBy())) {
            ticket.setFirstResponseAt(LocalDateTime.now());
        }

        Ticket saved = ticketRepository.save(ticket);
        
        // Notify relevant party
        if (!authorId.equals(ticket.getSubmittedBy())) {
            // Technician/Admin commented -> notify owner
            notificationService.sendNotification(ticket.getSubmittedBy(), "New Ticket Comment", 
                authorName + " commented on your ticket #" + ticketId, "INFO");
        } else if (ticket.getAssignedTo() != null) {
            // Owner commented -> notify technician
            notificationService.sendNotification(ticket.getAssignedTo(), "User Comment", 
                authorName + " commented on ticket #" + ticketId, "INFO");
        }

        return saved;
    }

    /**
     * Edit a comment. Only the comment author can edit their own comment.
     */
    public Ticket editComment(String ticketId, String commentId, CommentRequestDTO dto, String userId) {
        Ticket ticket = getTicketById(ticketId);
        TicketComment comment = ticket.getComments().stream()
                .filter(c -> c.getCommentId().equals(commentId))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Comment not found."));

        if (!comment.getAuthorId().equals(userId)) {
            throw new RuntimeException("Access denied: You can only edit your own comments.");
        }

        comment.setContent(dto.getContent());
        comment.setEdited(true);
        comment.setEditedAt(LocalDateTime.now());
        ticket.setUpdatedAt(LocalDateTime.now());
        return ticketRepository.save(ticket);
    }

    /**
     * Delete a comment.
     * Comment owner can delete their own. Admin can delete any comment.
     */
    public Ticket deleteComment(String ticketId, String commentId, String userId, String userRole) {
        Ticket ticket = getTicketById(ticketId);
        TicketComment comment = ticket.getComments().stream()
                .filter(c -> c.getCommentId().equals(commentId))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Comment not found."));

        boolean isOwner = comment.getAuthorId().equals(userId);
        boolean isAdmin = "ADMIN".equals(userRole) || "SUPER_ADMIN".equals(userRole);
        if (!isOwner && !isAdmin) {
            throw new RuntimeException("Access denied: You can only delete your own comments.");
        }

        ticket.getComments().removeIf(c -> c.getCommentId().equals(commentId));
        ticket.setUpdatedAt(LocalDateTime.now());
        return ticketRepository.save(ticket);
    }

    /**
     * SLA Metrics - calculates service-level timers for a ticket.
     * Returns:
     *   - timeToFirstResponseMinutes: how long until first staff/tech action
     *   - timeToResolutionMinutes: how long from creation to resolution
     * These are used to measure support team performance.
     */
    public Map<String, Object> getSlaMetrics(String ticketId) {
        Ticket ticket = getTicketById(ticketId);
        Map<String, Object> metrics = new HashMap<>();
        metrics.put("ticketId", ticket.getId());
        metrics.put("status", ticket.getStatus());
        metrics.put("createdAt", ticket.getCreatedAt());

        if (ticket.getFirstResponseAt() != null) {
            long mins = Duration.between(ticket.getCreatedAt(), ticket.getFirstResponseAt()).toMinutes();
            metrics.put("firstResponseAt", ticket.getFirstResponseAt());
            metrics.put("timeToFirstResponseMinutes", mins);
        } else {
            // Still waiting — show elapsed time so far
            long mins = Duration.between(ticket.getCreatedAt(), LocalDateTime.now()).toMinutes();
            metrics.put("firstResponseAt", null);
            metrics.put("timeToFirstResponseMinutes", "Pending (" + mins + " min elapsed)");
        }

        if (ticket.getResolvedAt() != null) {
            long mins = Duration.between(ticket.getCreatedAt(), ticket.getResolvedAt()).toMinutes();
            metrics.put("resolvedAt", ticket.getResolvedAt());
            metrics.put("timeToResolutionMinutes", mins);
        } else {
            metrics.put("resolvedAt", null);
            metrics.put("timeToResolutionMinutes", "Unresolved");
        }

        return metrics;
    }

    /**
     * Validate that a status transition is allowed for the given role.
     * Admin: can set any status.
     * Technician/Staff: OPEN→IN_PROGRESS, IN_PROGRESS→RESOLVED, RESOLVED→CLOSED only.
     * Regular user: can only move RESOLVED→CLOSED (close their own resolved ticket).
     */
    private void validateStatusTransition(String current, String next, String role) {
        boolean isAdmin = "ADMIN".equals(role) || "SUPER_ADMIN".equals(role);
        if (isAdmin) return;

        boolean isTechOrStaff = "TECHNICIAN".equals(role) || "STAFF".equals(role);
        if (isTechOrStaff) {
            if (("OPEN".equals(current)        && "IN_PROGRESS".equals(next)) ||
                ("IN_PROGRESS".equals(current) && "RESOLVED".equals(next))    ||
                ("RESOLVED".equals(current)    && "CLOSED".equals(next))) return;
            throw new RuntimeException("Technicians can only move: OPEN→IN_PROGRESS, IN_PROGRESS→RESOLVED, RESOLVED→CLOSED.");
        }

        // Regular user
        if ("RESOLVED".equals(current) && "CLOSED".equals(next)) return;
        throw new RuntimeException("You do not have permission to change the ticket status to " + next + ".");
    }
}
