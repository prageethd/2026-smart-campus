package com.smartcampus.modules.booking.mapper;

import com.smartcampus.modules.booking.dto.BookingRequestDTO;
import com.smartcampus.modules.booking.dto.BookingResponseDTO;
import com.smartcampus.modules.booking.model.Booking;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

// MapStruct interface — Spring auto-generates the implementation at compile time, no manual mapping needed
@Mapper(componentModel = "spring")
public interface BookingMapper {

    // Converts a Booking entity to a response DTO; status enum is converted to its String name for JSON output
    @Mapping(target = "status", expression = "java(booking.getStatus() != null ? booking.getStatus().name() : null)")
    BookingResponseDTO toResponseDTO(Booking booking);

    // Converts the incoming request DTO to a Booking entity; server-side fields are ignored here and set in the service
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "userId", ignore = true)
    @Mapping(target = "userName", ignore = true)
    @Mapping(target = "userEmail", ignore = true)
    @Mapping(target = "status", ignore = true)
    @Mapping(target = "rejectionReason", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    Booking toEntity(BookingRequestDTO requestDTO);
}
