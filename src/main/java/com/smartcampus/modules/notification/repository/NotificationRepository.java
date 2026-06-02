package com.smartcampus.modules.notification.repository;

import com.smartcampus.modules.notification.model.Notification;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface NotificationRepository extends MongoRepository<Notification, String> {
    List<Notification> findByUserIdOrderByCreatedAtDesc(String userId);
    void deleteByUserId(String userId);
}
