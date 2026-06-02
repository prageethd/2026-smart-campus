package com.smartcampus.modules.booking.repository;

import com.smartcampus.modules.booking.model.Booking;
import com.smartcampus.modules.booking.model.BookingStatus;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

// Spring Data repository — provides all standard CRUD operations for the Booking collection automatically
@Repository
public interface BookingRepository extends MongoRepository<Booking, String> {

    // Returns all bookings belonging to a specific user (used in admin or direct lookups)
    List<Booking> findByUserId(String userId);

    // Filters bookings by their current status (e.g. fetch all PENDING bookings)
    List<Booking> findByStatus(BookingStatus status);

    // Returns all bookings for a given resource (useful for viewing a resource's history)
    List<Booking> findByResourceId(String resourceId);

    // Custom MongoDB query: finds APPROVED bookings for the same resource whose time range overlaps the requested slot
    // Overlap condition: existing booking starts before requested end AND ends after requested start
    @Query("{ 'resourceId': ?0, 'status': 'APPROVED', 'startTime': { $lt: ?2 }, 'endTime': { $gt: ?1 } }")
    List<Booking> findConflictingBookings(String resourceId, LocalDateTime startTime, LocalDateTime endTime);

    // Returns a user's bookings sorted newest-first for the "My Bookings" view
    List<Booking> findByUserIdOrderByCreatedAtDesc(String userId);

    // Returns every booking in the system sorted newest-first for the admin overview
    List<Booking> findAllByOrderByCreatedAtDesc();
}
