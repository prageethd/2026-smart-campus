package com.smartcampus.modules.booking.model;

// Defines the four possible states a booking can be in throughout its lifecycle
public enum BookingStatus {
    PENDING,    // Booking submitted by user, waiting for admin review
    APPROVED,   // Admin accepted the booking — resource is reserved
    REJECTED,   // Admin denied the booking, rejection reason is stored
    CANCELLED   // User or admin cancelled an approved or pending booking
}
