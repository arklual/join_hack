package com.join.back.service;

import com.join.back.model.dto.NotificationResponse;
import com.join.back.model.entity.Notification;
import com.join.back.model.entity.NotificationType;
import com.join.back.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;

    /**
     * Creates a MATCH notification for a user.
     *
     * @param userId       recipient user id
     * @param matchId      id of the created match
     * @param companionName name of the matched companion
     * @param eventTitle   title of the event
     */
    @Transactional(transactionManager = "transactionManager")
    public Notification createMatchNotification(Long userId, Long matchId,
                                                String companionName, String eventTitle) {
        Notification notification = Notification.builder()
                .userId(userId)
                .type(NotificationType.MATCH)
                .title("New match!")
                .message("You matched with " + companionName + " at event \"" + eventTitle + "\"")
                .matchId(matchId)
                .read(false)
                .createdAt(LocalDateTime.now())
                .build();
        return notificationRepository.save(notification);
    }

    /**
     * Returns paginated notifications for a user, newest first.
     */
    @Transactional(readOnly = true, transactionManager = "transactionManager")
    public Page<NotificationResponse> getNotifications(Long userId, Pageable pageable) {
        return notificationRepository
                .findByUserIdOrderByCreatedAtDesc(userId, pageable)
                .map(this::toResponse);
    }

    /**
     * Returns count of unread notifications for a user.
     */
    @Transactional(readOnly = true, transactionManager = "transactionManager")
    public long countUnread(Long userId) {
        return notificationRepository.countByUserIdAndReadFalse(userId);
    }

    /**
     * Marks all unread notifications for a user as read.
     */
    @Transactional(transactionManager = "transactionManager")
    public void markAllRead(Long userId) {
        notificationRepository.markAllReadByUserId(userId);
    }

    private NotificationResponse toResponse(Notification n) {
        return new NotificationResponse(
                n.getId(),
                n.getType(),
                n.getTitle(),
                n.getMessage(),
                n.getMatchId(),
                n.isRead(),
                n.getCreatedAt()
        );
    }
}
