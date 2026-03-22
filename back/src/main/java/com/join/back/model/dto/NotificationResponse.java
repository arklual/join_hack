package com.join.back.model.dto;

import com.join.back.model.entity.NotificationType;

import java.time.LocalDateTime;

public record NotificationResponse(
        Long id,
        NotificationType type,
        String title,
        String message,
        Long matchId,
        boolean read,
        LocalDateTime createdAt
) {
}
