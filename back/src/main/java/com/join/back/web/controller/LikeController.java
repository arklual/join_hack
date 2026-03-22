package com.join.back.web.controller;

import com.join.back.model.dto.EventCardResponse;
import com.join.back.model.entity.User;
import com.join.back.repository.UserRepository;
import com.join.back.security.TelegramAuthenticationToken;
import com.join.back.service.LikeService;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/events")
@RequiredArgsConstructor
public class LikeController {

    private final LikeService likeService;
    private final UserRepository userRepository;

    @PostMapping("/{id}/like")
    public ResponseEntity<Void> likeEvent(@PathVariable Long id) {
        Long userId = requireCurrentUserId();
        likeService.like(userId, id);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{id}/like")
    public ResponseEntity<Void> unlikeEvent(@PathVariable Long id) {
        Long userId = requireCurrentUserId();
        likeService.unlike(userId, id);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/liked")
    public ResponseEntity<Page<EventCardResponse>> getLikedEvents(Pageable pageable) {
        Long userId = requireCurrentUserId();
        return ResponseEntity.ok(likeService.getLikedEvents(userId, pageable));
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
