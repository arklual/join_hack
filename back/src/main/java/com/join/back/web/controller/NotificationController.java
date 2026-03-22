package com.join.back.web.controller;

import com.join.back.model.dto.NotificationResponse;
import com.join.back.model.entity.User;
import com.join.back.repository.UserRepository;
import com.join.back.security.TelegramAuthenticationToken;
import com.join.back.service.NotificationService;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;
    private final UserRepository userRepository;

    @GetMapping
    public ResponseEntity<Page<NotificationResponse>> getNotifications(Pageable pageable) {
        Long userId = requireCurrentUserId();
        return ResponseEntity.ok(notificationService.getNotifications(userId, pageable));
    }

    @GetMapping("/unread-count")
    public ResponseEntity<Map<String, Long>> getUnreadCount() {
        Long userId = requireCurrentUserId();
        return ResponseEntity.ok(Map.of("count", notificationService.countUnread(userId)));
    }

    @PostMapping("/read-all")
    public ResponseEntity<Void> markAllRead() {
        Long userId = requireCurrentUserId();
        notificationService.markAllRead(userId);
        return ResponseEntity.ok().build();
    }

    private Long requireCurrentUserId() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication instanceof TelegramAuthenticationToken telegramAuth) {
            Long telegramId = telegramAuth.getTelegramId();
            User user = userRepository.findByTelegramId(telegramId)
                    .orElseThrow(() -> new EntityNotFoundException("User not found with telegramId: " + telegramId));
            return user.getId();
        }
        throw new IllegalStateException("User is not authenticated via Telegram");
    }
}
