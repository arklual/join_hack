package com.join.back.web.controller;

import com.join.back.model.entity.User;
import com.join.back.repository.UserRepository;
import com.join.back.security.TelegramAuthenticationToken;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

/**
 * Base class for controllers that require Telegram authentication.
 * Provides helpers to extract current user's telegramId and userId from the security context.
 */
@RequiredArgsConstructor
public abstract class BaseAuthController {

    protected final UserRepository userRepository;

    /**
     * Returns the Telegram ID of the authenticated user.
     * Throws {@link IllegalStateException} if the context doesn't hold a Telegram token.
     */
    protected Long getCurrentTelegramId() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication instanceof TelegramAuthenticationToken telegramAuth) {
            return telegramAuth.getTelegramId();
        }
        throw new IllegalStateException("User is not authenticated via Telegram");
    }

    /**
     * Returns the database user ID of the authenticated user.
     * Throws {@link EntityNotFoundException} if the user doesn't exist.
     */
    protected Long requireCurrentUserId() {
        Long telegramId = getCurrentTelegramId();
        User user = userRepository.findByTelegramId(telegramId)
                .orElseThrow(() -> new EntityNotFoundException("User not found with telegramId: " + telegramId));
        return user.getId();
    }

    /**
     * Returns the database user ID of the authenticated user, or {@code null} if not found.
     * Use this for optional auth scenarios (e.g., public endpoints that enrich response for logged-in users).
     */
    protected Long getCurrentUserIdOrNull() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication instanceof TelegramAuthenticationToken telegramAuth) {
            Long telegramId = telegramAuth.getTelegramId();
            return userRepository.findByTelegramId(telegramId)
                    .map(User::getId)
                    .orElse(null);
        }
        return null;
    }
}
