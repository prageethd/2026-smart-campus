package com.smartcampus.modules.booking.controller;

import com.smartcampus.modules.booking.dto.BookingRequestDTO;
import com.smartcampus.modules.booking.dto.BookingResponseDTO;
import com.smartcampus.modules.booking.dto.BookingStatusUpdateDTO;
import com.smartcampus.modules.booking.service.BookingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

// REST controller that exposes all booking endpoints under /api/bookings
@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService bookingService;

    // Constructor injection — BookingService holds all the business logic
    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    // POST /api/bookings — authenticated user submits a new booking request; returns 201 Created on success
    @PostMapping
    public ResponseEntity<?> createBooking(@Valid @RequestBody BookingRequestDTO requestDTO) {
        try {
            // Extract the logged-in user's email from the JWT token stored in the security context
            String email = (String) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
            BookingResponseDTO response = bookingService.createBooking(requestDTO, email);
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (IllegalArgumentException | IllegalStateException e) {
            // Return 400 Bad Request with the validation or conflict error message
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // GET /api/bookings/my — returns only the bookings that belong to the currently logged-in user
    @GetMapping("/my")
    public ResponseEntity<List<BookingResponseDTO>> getMyBookings() {
        String email = (String) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return ResponseEntity.ok(bookingService.getMyBookings(email));
    }

    // GET /api/bookings — returns all bookings in the system; intended for admin use
    @GetMapping
    public ResponseEntity<List<BookingResponseDTO>> getAllBookings() {
        return ResponseEntity.ok(bookingService.getAllBookings());
    }

    // GET /api/bookings/{id} — fetches a single booking by its ID; returns 404 if not found
    @GetMapping("/{id}")
    public ResponseEntity<?> getBookingById(@PathVariable String id) {
        try {
            return ResponseEntity.ok(bookingService.getBookingById(id));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", e.getMessage()));
        }
    }

    // PUT /api/bookings/{id}/approve — admin approves a PENDING booking; re-checks conflicts before approving
    @PutMapping("/{id}/approve")
    public ResponseEntity<?> approveBooking(@PathVariable String id) {
        try {
            return ResponseEntity.ok(bookingService.approveBooking(id));
        } catch (IllegalStateException e) {
            // 400 if booking is not in PENDING state or a conflict was found at approval time
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", e.getMessage()));
        }
    }

    // PUT /api/bookings/{id}/reject — admin rejects a PENDING booking and provides a reason in the request body
    @PutMapping("/{id}/reject")
    public ResponseEntity<?> rejectBooking(@PathVariable String id, @RequestBody BookingStatusUpdateDTO dto) {
        try {
            return ResponseEntity.ok(bookingService.rejectBooking(id, dto));
        } catch (IllegalStateException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", e.getMessage()));
        }
    }

    // PATCH /api/bookings/{id}/cancel — booking owner cancels their own APPROVED or PENDING booking
    @PatchMapping("/{id}/cancel")
    public ResponseEntity<?> cancelBooking(@PathVariable String id) {
        try {
            String email = (String) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
            return ResponseEntity.ok(bookingService.cancelBooking(id, email));
        } catch (SecurityException e) {
            // 403 Forbidden if the logged-in user does not own this booking
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", e.getMessage()));
        } catch (IllegalStateException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", e.getMessage()));
        }
    }

    // GET /api/bookings/check-availability — real-time slot checker; returns { available: true/false } without creating a booking
    @GetMapping("/check-availability")
    public ResponseEntity<?> checkAvailability(
            @RequestParam String resourceId,
            @RequestParam String startTime,
            @RequestParam String endTime) {
        try {
            // Parse the ISO datetime strings sent as query parameters from the frontend
            java.time.LocalDateTime start = java.time.LocalDateTime.parse(startTime);
            java.time.LocalDateTime end = java.time.LocalDateTime.parse(endTime);
            boolean available = bookingService.isAvailable(resourceId, start, end);
            return ResponseEntity.ok(java.util.Map.of("available", available));
        } catch (Exception e) {
            // Return 400 if the datetime strings cannot be parsed
            return ResponseEntity.badRequest().body(java.util.Map.of("error", "Invalid time format"));
        }
    }

    // DELETE /api/bookings/{id} — permanently deletes a booking record; admin only; returns 204 No Content
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteBooking(@PathVariable String id) {
        try {
            bookingService.deleteBooking(id);
            return ResponseEntity.noContent().build(); // 204 — successful delete with no response body
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", e.getMessage()));
        }
    }
}
