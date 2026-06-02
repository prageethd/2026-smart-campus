package com.smartcampus.modules.admin.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDateTime;

@Document(collection = "admin_login_logs")
public class AdminLoginLog {
    @Id
    private String id;
    private String adminEmail;
    private String ipAddress;
    private String userAgent;
    private String status; // SUCCESS, FAILURE
    private LocalDateTime timestamp = LocalDateTime.now();

    public AdminLoginLog() {}

    public AdminLoginLog(String adminEmail, String ipAddress, String userAgent, String status) {
        this.adminEmail = adminEmail;
        this.ipAddress = ipAddress;
        this.userAgent = userAgent;
        this.status = status;
    }

    // Getters and Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getAdminEmail() { return adminEmail; }
    public void setAdminEmail(String adminEmail) { this.adminEmail = adminEmail; }
    public String getIpAddress() { return ipAddress; }
    public void setIpAddress(String ipAddress) { this.ipAddress = ipAddress; }
    public String getUserAgent() { return userAgent; }
    public void setUserAgent(String userAgent) { this.userAgent = userAgent; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public LocalDateTime getTimestamp() { return timestamp; }
    public void setTimestamp(LocalDateTime timestamp) { this.timestamp = timestamp; }
}
