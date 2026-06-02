package com.smartcampus.modules.admin.controller;

import com.smartcampus.modules.admin.model.AdminLoginLog;
import com.smartcampus.modules.admin.repository.AdminLoginLogRepository;
import com.smartcampus.modules.audit.model.LoginLog;
import com.smartcampus.modules.audit.repository.LoginLogRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/platform/audit") // Generalized base path
@CrossOrigin(origins = "http://localhost:5173")
public class AdminAuditController {

    @Autowired
    private AdminLoginLogRepository adminLoginLogRepository;

    @Autowired
    private LoginLogRepository loginLogRepository;

    @GetMapping("/admin-logins")
    public ResponseEntity<List<AdminLoginLog>> getAdminLoginLogs() {
        return new ResponseEntity<>(adminLoginLogRepository.findAllByOrderByTimestampDesc(), HttpStatus.OK);
    }

    @GetMapping("/user-logins")
    public ResponseEntity<List<LoginLog>> getUserLoginLogs() {
        return new ResponseEntity<>(loginLogRepository.findAllByOrderByTimestampDesc(), HttpStatus.OK);
    }

    @PostMapping
    public ResponseEntity<AdminLoginLog> logAdminLogin(@RequestBody AdminLoginLog log) {
        return new ResponseEntity<>(adminLoginLogRepository.save(log), HttpStatus.CREATED);
    }
}
