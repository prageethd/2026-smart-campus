package com.smartcampus.modules.booking.dto;

// Carries the rejection reason sent by the admin when rejecting a booking
public class BookingStatusUpdateDTO {

    private String reason; // Admin-written explanation shown to the user after rejection

    public BookingStatusUpdateDTO() {}

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
}
