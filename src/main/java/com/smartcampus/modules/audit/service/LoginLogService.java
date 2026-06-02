package com.smartcampus.modules.audit.service;

import com.smartcampus.modules.audit.model.LoginLog;
import com.smartcampus.modules.audit.repository.LoginLogRepository;
import jakarta.servlet.http.HttpServletRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class LoginLogService {

    private static final Logger logger = LoggerFactory.getLogger(LoginLogService.class);

    @Autowired
    private LoginLogRepository loginLogRepository;

    public void logLogin(String email, String loginType, String status, HttpServletRequest request) {
        logLogin(email, loginType, status, null, request);
    }

    public void logLogin(String email, String loginType, String status, String errorMessage, HttpServletRequest request) {
        String ipAddress = request.getRemoteAddr();
        String userAgent = request.getHeader("User-Agent");

        LoginLog log = new LoginLog(email, loginType, status, ipAddress, userAgent);
        log.setErrorMessage(errorMessage);

        try {
            loginLogRepository.save(log);
            logger.info("Login Log Created: {} | Type: {} | Status: {}", email, loginType, status);
        } catch (Exception e) {
            logger.error("FAILED to save login log for {}: {}", email, e.getMessage());
        }
    }
}
