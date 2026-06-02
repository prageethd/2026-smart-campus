package com.smartcampus.modules.audit.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDateTime;

@Document(collection = "login_logs")
public class LoginLog {

    @Id
    private String id;
    private String email;
    private LocalDateTime timestamp;
    private String loginType; // EMAIL_PASSWORD, GOOGLE_OAUTH2
    private String status;    // SUCCESS, FAILURE
    private String ipAddress;
    private String userAgent;
    private String errorMessage;

    public LoginLog() {
        this.timestamp = LocalDateTime.now();
    }

    public LoginLog(String email, String loginType, String status, String ipAddress, String userAgent) {
        this.email = email;
        this.loginType = loginType;
        this.status = status;
        this.ipAddress = ipAddress;
        this.userAgent = userAgent;
        this.timestamp = LocalDateTime.now();
    }

    // Getters and Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public LocalDateTime getTimestamp() { return timestamp; }
    public void setTimestamp(LocalDateTime timestamp) { this.timestamp = timestamp; }
    public String getLoginType() { return loginType; }
    public void setLoginType(String loginType) { this.loginType = loginType; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getIpAddress() { return ipAddress; }
    public void setIpAddress(String ipAddress) { this.ipAddress = ipAddress; }
    public String getUserAgent() { return userAgent; }
    public void setUserAgent(String userAgent) { this.userAgent = userAgent; }
    public String getErrorMessage() { return errorMessage; }
    public void setErrorMessage(String errorMessage) { this.errorMessage = errorMessage; }
}
