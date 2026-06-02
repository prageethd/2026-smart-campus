package com.smartcampus;

import com.smartcampus.modules.booking.repository.BookingRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.Map;
import java.util.HashMap;
import java.time.LocalDateTime;
import java.io.File;
import java.lang.management.ManagementFactory;

@RestController
public class StatusController {

    @Autowired
    private MongoTemplate mongoTemplate;

    @Autowired
    private BookingRepository bookingRepository;

    @GetMapping("/api/ping")
    public String ping() {
        return "pong";
    }

    @GetMapping("/api/status")
    public Map<String, Object> getStatus() {
        boolean dbStatus = false;
        long totalBookings = 0;
        try {
            mongoTemplate.getDb().listCollectionNames();
            dbStatus = true;
            totalBookings = bookingRepository.count();
        } catch (Exception e) {
            // Log error or handle
        }

        // Server Metrics
        File root = new File("/");
        long freeSpace = root.getFreeSpace() / (1024 * 1024 * 1024); // GB
        long uptime = ManagementFactory.getRuntimeMXBean().getUptime() / 1000; // Seconds

        Map<String, Object> status = new HashMap<>();
        status.put("status", "UP");
        status.put("db_active", dbStatus);
        status.put("booking_count", totalBookings);
        status.put("uptime_s", uptime);
        status.put("storage_gb", freeSpace);
        status.put("message", "SCOH Pulse Active");
        status.put("version", "4.0.5");
        status.put("java_v", System.getProperty("java.version"));
        status.put("ts", LocalDateTime.now().toString());
        
        return status;
    }
}
