package com.smartcampus.modules.audit.repository;

import com.smartcampus.modules.audit.model.LoginLog;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LoginLogRepository extends MongoRepository<LoginLog, String> {
    List<LoginLog> findByEmailOrderByTimestampDesc(String email);
    List<LoginLog> findAllByOrderByTimestampDesc();
}
