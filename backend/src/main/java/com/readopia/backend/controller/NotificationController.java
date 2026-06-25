package com.readopia.backend.controller;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.readopia.backend.entity.Notification;
import com.readopia.backend.service.NotificationService;

@RestController
@CrossOrigin(origins = "*")
@RequestMapping("/api/notifications")
public class NotificationController {
    @Autowired
    private NotificationService notificationService;
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Notification>> getNotifications(@PathVariable Integer userId) {
        return ResponseEntity.ok(notificationService.getUserNotifications(userId));
    }
    @PutMapping("/read/{notificationId}")
    public ResponseEntity<?> markAsRead(@PathVariable Integer notificationId) {
        try {
            Notification updated = notificationService.markAsRead(notificationId);
            return ResponseEntity.ok(Map.of("message", "✔ Đã đánh dấu đọc thông báo!", "data", updated));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
    @PostMapping("/add-test")
    public ResponseEntity<Notification> addTestNotification(@RequestBody Map<String, Object> payload) {
        Integer userId = (Integer) payload.get("userId");
        String message = (String) payload.get("message");
        return ResponseEntity.ok(notificationService.createNotification(userId, message));
    }
}