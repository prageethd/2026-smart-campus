package com.smartcampus.modules.ticketing.controller;

import com.smartcampus.modules.admin.model.Administrator;
import com.smartcampus.modules.admin.service.AdministratorService;
import com.smartcampus.modules.ticketing.dto.CommentRequestDTO;
import com.smartcampus.modules.ticketing.dto.TicketRequestDTO;
import com.smartcampus.modules.ticketing.dto.TicketStatusUpdateDTO;
import com.smartcampus.modules.ticketing.model.Ticket;
import com.smartcampus.modules.ticketing.service.TicketService;
import com.smartcampus.modules.user.model.User;
import com.smartcampus.modules.user.service.UserService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

/**
 * TicketController - REST API for the incident ticketing module.
 * Base path: /api/tickets
 *
 * Endpoints:
 *   POST   /api/tickets                        - create ticket
 *   GET    /api/tickets                        - list tickets (role-filtered)
 *   GET    /api/tickets/my                     - current user's own tickets
 *   GET    /api/tickets/assigned               - tickets assigned to current technician
 *   GET    /api/tickets/{id}                   - single ticket
 *   PATCH  /api/tickets/{id}/status            - update status
 *   PUT    /api/tickets/{id}/assign            - admin assigns to technician
 *   PATCH  /api/tickets/{id}/assign            - technician self-assigns
 *   DELETE /api/tickets/{id}                   - delete ticket
 *   POST   /api/tickets/{id}/attachments       - upload images (max 3)
 *   POST   /api/tickets/{id}/comments          - add comment
 *   PUT    /api/tickets/{id}/comments/{cid}    - edit comment
 *   DELETE /api/tickets/{id}/comments/{cid}    - delete comment
 *   GET    /api/tickets/{id}/sla               - SLA metrics
 */
@RestController
@RequestMapping("/api/tickets")
public class TicketController {

    @Autowired
    private TicketService ticketService;

    @Autowired
    private UserService userService;

    @Autowired
    private AdministratorService administratorService;

    /**
     * Resolve the current logged-in user from JWT.
     * Checks both regular users and administrators collections.
     */
    private User getCurrentUser() {
        String email = (String) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

        java.util.Optional<User> userOpt = userService.findByEmail(email);
        if (userOpt.isPresent()) return userOpt.get();

        // Admin users are stored in a separate collection
        java.util.Optional<Administrator> adminOpt = administratorService.findByEmail(email);
        if (adminOpt.isPresent()) {
            Administrator admin = adminOpt.get();
            User sessionUser = new User();
            sessionUser.setId(admin.getId());
            sessionUser.setFirstName(admin.getFirstName());
            sessionUser.setLastName(admin.getLastName());
            sessionUser.setEmail(admin.getEmail());
            sessionUser.setRole("Super Administrator".equalsIgnoreCase(admin.getRole()) ? "SUPER_ADMIN" : "ADMIN");
            sessionUser.setAdminId(admin.getAdminId());
            return sessionUser;
        }

        throw new RuntimeException("Authenticated user not found.");
    }

    // ── POST /api/tickets  →  Create a new incident ticket ───────────────────────
    @PostMapping
    public ResponseEntity<Ticket> createTicket(@Valid @RequestBody TicketRequestDTO dto) {
        User user = getCurrentUser();
        String name = user.getFirstName() + " " + user.getLastName();
        Ticket ticket = ticketService.createTicket(dto, user.getId(), name);
        return ResponseEntity.status(HttpStatus.CREATED).body(ticket);
    }

    /**
     * GET /api/tickets  →  Role-based ticket list.
     * Admin/SuperAdmin: all tickets.
     * Technician/Staff: only tickets assigned to them.
     * Regular user: only their own submitted tickets.
     * Optional filters: status, priority.
     */
    @GetMapping
    public ResponseEntity<List<Ticket>> getAllTickets(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String priority) {
        User user = getCurrentUser();
        String role = user.getRole();
        List<Ticket> tickets;

        if ("ADMIN".equals(role) || "SUPER_ADMIN".equals(role)) {
            tickets = (status != null)
                    ? ticketService.getTicketsByStatus(status.toUpperCase())
                    : ticketService.getAllTickets();
        } else if ("TECHNICIAN".equals(role) || "STAFF".equals(role)) {
            tickets = ticketService.getAssignedTickets(user.getId());
            if (status != null) {
                String s = status.toUpperCase();
                tickets = tickets.stream().filter(t -> s.equals(t.getStatus())).toList();
            }
        } else {
            tickets = ticketService.getMyTickets(user.getId());
            if (status != null) {
                String s = status.toUpperCase();
                tickets = tickets.stream().filter(t -> s.equals(t.getStatus())).toList();
            }
        }

        if (priority != null) {
            String p = priority.toUpperCase();
            tickets = tickets.stream().filter(t -> p.equals(t.getPriority())).toList();
        }

        return ResponseEntity.ok(tickets);
    }

    // ── GET /api/tickets/my  →  Only the current user's submitted tickets ─────────
    @GetMapping("/my")
    public ResponseEntity<List<Ticket>> getMyTickets() {
        User user = getCurrentUser();
        return ResponseEntity.ok(ticketService.getMyTickets(user.getId()));
    }

    // ── GET /api/tickets/assigned  →  Tickets assigned to the current technician ──
    @GetMapping("/assigned")
    public ResponseEntity<List<Ticket>> getAssignedTickets() {
        User user = getCurrentUser();
        return ResponseEntity.ok(ticketService.getAssignedTickets(user.getId()));
    }

    // ── GET /api/tickets/{id}  →  Get a single ticket by ID ──────────────────────
    @GetMapping("/{id}")
    public ResponseEntity<Ticket> getTicketById(@PathVariable String id) {
        return ResponseEntity.ok(ticketService.getTicketById(id));
    }

    // ── PATCH /api/tickets/{id}/status  →  Update ticket status ──────────────────
    // Technician: OPEN→IN_PROGRESS→RESOLVED→CLOSED
    // Admin: any transition, including REJECTED
    @PatchMapping("/{id}/status")
    public ResponseEntity<Ticket> updateStatus(
            @PathVariable String id,
            @Valid @RequestBody TicketStatusUpdateDTO dto) {
        User user = getCurrentUser();
        Ticket updated = ticketService.updateTicketStatus(id, dto, user.getId(), user.getRole());
        return ResponseEntity.ok(updated);
    }

    // ── PUT /api/tickets/{id}/assign  →  Admin assigns ticket to a technician ─────
    @PutMapping("/{id}/assign")
    public ResponseEntity<Ticket> assignTicketPut(
            @PathVariable String id,
            @RequestBody Map<String, String> body) {
        User user = getCurrentUser();
        String role = user.getRole();
        if (!"ADMIN".equals(role) && !"SUPER_ADMIN".equals(role)
                && !"TECHNICIAN".equals(role) && !"STAFF".equals(role)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(null);
        }
        String techId   = body.getOrDefault("technicianId",   user.getId());
        String techName = body.getOrDefault("technicianName", user.getFirstName() + " " + user.getLastName());
        return ResponseEntity.ok(ticketService.assignTicket(id, techId, techName));
    }

    // ── PATCH /api/tickets/{id}/assign  →  Technician self-assigns a ticket ───────
    @PatchMapping("/{id}/assign")
    public ResponseEntity<Ticket> assignTicket(
            @PathVariable String id,
            @RequestBody Map<String, String> body) {
        User user = getCurrentUser();
        String role = user.getRole();
        if (!"TECHNICIAN".equals(role) && !"STAFF".equals(role)
                && !"ADMIN".equals(role) && !"SUPER_ADMIN".equals(role)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        String techId   = body.getOrDefault("technicianId",   user.getId());
        String techName = body.getOrDefault("technicianName", user.getFirstName() + " " + user.getLastName());
        return ResponseEntity.ok(ticketService.assignTicket(id, techId, techName));
    }

    // ── DELETE /api/tickets/{id}  →  Delete a ticket ─────────────────────────────
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteTicket(@PathVariable String id) {
        User user = getCurrentUser();
        ticketService.deleteTicket(id, user.getId(), user.getRole());
        return ResponseEntity.ok(Map.of("message", "Ticket deleted successfully."));
    }

    /**
     * POST /api/tickets/{id}/attachments  →  Upload up to 3 images.
     * Images are evidence (e.g. damaged projector, error screen).
     * Only the ticket owner can upload. Max 3 total, 5MB each.
     */
    @PostMapping("/{id}/attachments")
    public ResponseEntity<Ticket> addAttachments(
            @PathVariable String id,
            @RequestParam("files") List<MultipartFile> files) {
        try {
            User user = getCurrentUser();
            Ticket updated = ticketService.addAttachments(id, files, user.getId());
            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            throw new RuntimeException(e.getMessage());
        }
    }

    // ── POST /api/tickets/{id}/comments  →  Add a comment to a ticket ────────────
    @PostMapping("/{id}/comments")
    public ResponseEntity<Ticket> addComment(
            @PathVariable String id,
            @Valid @RequestBody CommentRequestDTO dto) {
        User user = getCurrentUser();
        String name = user.getFirstName() + " " + user.getLastName();
        Ticket updated = ticketService.addComment(id, dto, user.getId(), name, user.getRole());
        return ResponseEntity.ok(updated);
    }

    // ── PUT /api/tickets/{id}/comments/{commentId}  →  Edit own comment ──────────
    @PutMapping("/{id}/comments/{commentId}")
    public ResponseEntity<Ticket> editComment(
            @PathVariable String id,
            @PathVariable String commentId,
            @Valid @RequestBody CommentRequestDTO dto) {
        User user = getCurrentUser();
        Ticket updated = ticketService.editComment(id, commentId, dto, user.getId());
        return ResponseEntity.ok(updated);
    }

    // ── DELETE /api/tickets/{id}/comments/{commentId}  →  Delete comment ─────────
    // Owner can delete their own; admin can delete any
    @DeleteMapping("/{id}/comments/{commentId}")
    public ResponseEntity<Map<String, String>> deleteComment(
            @PathVariable String id,
            @PathVariable String commentId) {
        User user = getCurrentUser();
        ticketService.deleteComment(id, commentId, user.getId(), user.getRole());
        return ResponseEntity.ok(Map.of("message", "Comment deleted."));
    }

    /**
     * GET /api/tickets/{id}/sla  →  SLA metrics for a ticket.
     * Returns time-to-first-response and time-to-resolution in minutes.
     */
    @GetMapping("/{id}/sla")
    public ResponseEntity<Map<String, Object>> getSlaMetrics(@PathVariable String id) {
        return ResponseEntity.ok(ticketService.getSlaMetrics(id));
    }
}
