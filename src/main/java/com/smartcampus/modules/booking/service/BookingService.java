package com.smartcampus.modules.booking.service;

import com.smartcampus.modules.booking.dto.BookingRequestDTO;
import com.smartcampus.modules.booking.dto.BookingResponseDTO;
import com.smartcampus.modules.booking.dto.BookingStatusUpdateDTO;
import com.smartcampus.modules.booking.mapper.BookingMapper;
import com.smartcampus.modules.booking.model.Booking;
import com.smartcampus.modules.booking.model.BookingStatus;
import com.smartcampus.modules.booking.repository.BookingRepository;
import com.smartcampus.modules.user.model.User;
import com.smartcampus.modules.user.repository.UserRepository;
import com.smartcampus.modules.notification.service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

// Contains all business logic for the booking module — controllers call this, never the repository directly
@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final BookingMapper bookingMapper;
    private final UserRepository userRepository;
    
    @Autowired
    private NotificationService notificationService;

    // Dependencies injected via constructor — preferred over @Autowired for testability
    public BookingService(BookingRepository bookingRepository, BookingMapper bookingMapper, UserRepository userRepository) {
        this.bookingRepository = bookingRepository;
        this.bookingMapper = bookingMapper;
        this.userRepository = userRepository;
    }

    // Creates a new booking after validating time range, past-time guard, and scheduling conflicts
    public BookingResponseDTO createBooking(BookingRequestDTO requestDTO, String userEmail) {

        // Reject if end time is not strictly after start time
        if (!requestDTO.getEndTime().isAfter(requestDTO.getStartTime())) {
            throw new IllegalArgumentException("End time must be after start time");
        }

        // Reject if the requested start time is already in the past
        if (requestDTO.getStartTime().isBefore(LocalDateTime.now())) {
            throw new IllegalArgumentException("Start time cannot be in the past");
        }

        // Query the DB for any APPROVED bookings that overlap this time slot for the same resource
        List<Booking> conflicts = bookingRepository.findConflictingBookings(
                requestDTO.getResourceId(),
                requestDTO.getStartTime(),
                requestDTO.getEndTime()
        );
        if (!conflicts.isEmpty()) {
            // Throw if a conflict exists — prevents double-booking the same resource
            throw new IllegalStateException("This resource is already booked for the selected time slot. Please choose a different time.");
        }

        // Look up the authenticated user to attach their info to the booking record
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Map the DTO to a Booking entity and fill in the server-side fields
        Booking booking = bookingMapper.toEntity(requestDTO);
        booking.setUserId(user.getId());
        booking.setUserName(user.getFirstName() + " " + user.getLastName());
        booking.setUserEmail(user.getEmail());
        booking.setStatus(BookingStatus.PENDING); // All new bookings start as PENDING
        booking.setCreatedAt(LocalDateTime.now());
        booking.setUpdatedAt(LocalDateTime.now());
        
        Booking saved = bookingRepository.save(booking);
        
        // Notify Admins of new pending request
        notificationService.broadcastToAdmins("New Booking Request", 
            "A new booking request for " + requestDTO.getResourceId() + " was submitted by " + booking.getUserName(), "INFO");

        return bookingMapper.toResponseDTO(saved);
    }

    // Returns only the bookings that belong to the currently authenticated user
    public List<BookingResponseDTO> getMyBookings(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return bookingRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream().map(bookingMapper::toResponseDTO).collect(Collectors.toList());
    }

    // Returns every booking in the system — intended for admin use only
    public List<BookingResponseDTO> getAllBookings() {
        return bookingRepository.findAllByOrderByCreatedAtDesc()
                .stream().map(bookingMapper::toResponseDTO).collect(Collectors.toList());
    }

    // Fetches a single booking by its ID — throws 404-style exception if not found
    public BookingResponseDTO getBookingById(String id) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Booking not found with id: " + id));
        return bookingMapper.toResponseDTO(booking);
    }

    // Admin approves a PENDING booking — re-checks conflicts at approval time to prevent race conditions
    public BookingResponseDTO approveBooking(String id) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Booking not found with id: " + id));

        // Only PENDING bookings can be approved — prevents approving already-processed bookings
        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new IllegalStateException("Only PENDING bookings can be approved");
        }

        // Second conflict check at approval time — another booking may have been approved in the meantime
        List<Booking> conflicts = bookingRepository.findConflictingBookings(
                booking.getResourceId(), booking.getStartTime(), booking.getEndTime()
        );
        if (!conflicts.isEmpty()) {
            throw new IllegalStateException("Cannot approve: a conflicting booking already exists for this time slot");
        }

        booking.setStatus(BookingStatus.APPROVED);
        booking.setUpdatedAt(LocalDateTime.now());
        Booking saved = bookingRepository.save(booking);
        
        // Notify User
        notificationService.sendNotification(booking.getUserId(), "Booking Approved", 
            "Your booking request for " + booking.getResourceName() + " has been approved.", "SUCCESS");
            
        return bookingMapper.toResponseDTO(saved);
    }

    // Admin rejects a PENDING booking and stores the reason so the user can see why
    public BookingResponseDTO rejectBooking(String id, BookingStatusUpdateDTO dto) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Booking not found with id: " + id));

        // Only PENDING bookings can be rejected — approved bookings must be cancelled instead
        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new IllegalStateException("Only PENDING bookings can be rejected");
        }

        booking.setStatus(BookingStatus.REJECTED);
        booking.setRejectionReason(dto.getReason()); // Store the reason so the user sees it in their booking list
        booking.setUpdatedAt(LocalDateTime.now());
        Booking saved = bookingRepository.save(booking);
        
        // Notify User
        notificationService.sendNotification(booking.getUserId(), "Booking Rejected", 
            "Your booking request for " + booking.getResourceName() + " was rejected: " + dto.getReason(), "WARNING");
            
        return bookingMapper.toResponseDTO(saved);
    }

    // Allows the booking owner to cancel their own APPROVED or PENDING booking
    public BookingResponseDTO cancelBooking(String id, String userEmail) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Booking not found with id: " + id));

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Security check — only the user who created the booking can cancel it
        if (!booking.getUserId().equals(user.getId())) {
            throw new SecurityException("You are not authorized to cancel this booking");
        }

        // Only APPROVED or PENDING bookings make sense to cancel — REJECTED/CANCELLED ones are already done
        if (booking.getStatus() != BookingStatus.APPROVED && booking.getStatus() != BookingStatus.PENDING) {
            throw new IllegalStateException("Only APPROVED or PENDING bookings can be cancelled");
        }

        booking.setStatus(BookingStatus.CANCELLED);
        booking.setUpdatedAt(LocalDateTime.now());
        return bookingMapper.toResponseDTO(bookingRepository.save(booking));
    }

    // Real-time availability check — returns true if no APPROVED booking overlaps the requested slot
    public boolean isAvailable(String resourceId, LocalDateTime startTime, LocalDateTime endTime) {
        List<Booking> conflicts = bookingRepository.findConflictingBookings(resourceId, startTime, endTime);
        return conflicts.isEmpty(); // Empty conflict list means the slot is free
    }

    // Permanently removes a booking record from the database — admin only
    public void deleteBooking(String id) {
        if (!bookingRepository.existsById(id)) {
            throw new RuntimeException("Booking not found with id: " + id);
        }
        bookingRepository.deleteById(id);
    }
}
