package com.smartcampus.modules.notification.service;

import com.smartcampus.modules.notification.model.Notification;
import com.smartcampus.modules.notification.repository.NotificationRepository;
import com.smartcampus.modules.admin.repository.AdministratorRepository;
import com.smartcampus.modules.admin.model.Administrator;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;

@Service
public class NotificationService {
    private final NotificationRepository notificationRepository;
    private final AdministratorRepository administratorRepository;
    private final Map<String, List<SseEmitter>> emitters = new ConcurrentHashMap<>();

    @Autowired
    public NotificationService(NotificationRepository notificationRepository, AdministratorRepository administratorRepository) {
        this.notificationRepository = notificationRepository;
        this.administratorRepository = administratorRepository;
    }

    public SseEmitter createEmitter(String userId) {
        SseEmitter emitter = new SseEmitter(Long.MAX_VALUE);
        emitters.computeIfAbsent(userId, k -> new CopyOnWriteArrayList<>()).add(emitter);

        emitter.onCompletion(() -> removeEmitter(userId, emitter));
        emitter.onTimeout(() -> removeEmitter(userId, emitter));
        emitter.onError((e) -> removeEmitter(userId, emitter));

        return emitter;
    }

    private void removeEmitter(String userId, SseEmitter emitter) {
        List<SseEmitter> userEmitters = emitters.get(userId);
        if (userEmitters != null) {
            userEmitters.remove(emitter);
            if (userEmitters.isEmpty()) {
                emitters.remove(userId);
            }
        }
    }

    public Notification sendNotification(String userId, String title, String message, String type) {
        Notification notification = new Notification(userId, title, message, type);
        Notification savedNotification = notificationRepository.save(notification);

        List<SseEmitter> userEmitters = emitters.get(userId);
        if (userEmitters != null) {
            for (SseEmitter emitter : userEmitters) {
                try {
                    emitter.send(SseEmitter.event()
                            .name("notification")
                            .data(savedNotification));
                } catch (IOException e) {
                    removeEmitter(userId, emitter);
                }
            }
        }
        return savedNotification;
    }

    public void broadcastToAdmins(String title, String message, String type) {
        List<Administrator> admins = administratorRepository.findAll();
        for (Administrator admin : admins) {
            sendNotification(admin.getId(), title, message, type);
        }
    }

    public List<Notification> getNotificationsForUser(String userId) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public void markAsRead(String notificationId) {
        notificationRepository.findById(notificationId).ifPresent(n -> {
            n.setRead(true);
            notificationRepository.save(n);
        });
    }

    public void markAllAsRead(String userId) {
        List<Notification> notifications = notificationRepository.findByUserIdOrderByCreatedAtDesc(userId);
        notifications.forEach(n -> n.setRead(true));
        notificationRepository.saveAll(notifications);
    }

    public void clearAll(String userId) {
        notificationRepository.deleteByUserId(userId);
    }
}
