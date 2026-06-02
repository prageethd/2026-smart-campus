package com.smartcampus.config;

import com.smartcampus.modules.booking.mapper.BookingMapper;
import com.smartcampus.modules.booking.mapper.BookingMapperImpl;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class MapperConfig {

    @Bean
    public BookingMapper bookingMapper() {
        return new BookingMapperImpl();
    }
}
