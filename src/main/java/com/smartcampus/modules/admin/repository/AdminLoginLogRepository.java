package com.smartcampus.modules.admin.repository;

import com.smartcampus.modules.admin.model.AdminLoginLog;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface AdminLoginLogRepository extends MongoRepository<AdminLoginLog, String> {
    List<AdminLoginLog> findAllByOrderByTimestampDesc();
}
