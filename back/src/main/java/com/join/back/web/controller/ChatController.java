package com.join.back.web.controller;

import com.join.back.model.dto.ChatMessageResponse;
import com.join.back.model.dto.ChatResponse;
import com.join.back.model.dto.IceBreakerResponse;
import com.join.back.model.dto.SendMessageRequest;
import com.join.back.model.entity.User;
import com.join.back.repository.UserRepository;
import com.join.back.security.TelegramAuthenticationToken;
import com.join.back.service.ChatService;
import com.join.back.service.IceBreakerService;
import jakarta.persistence.EntityNotFoundException;
import jakarta.validation.Valid;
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
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/chats")
@RequiredArgsConstructor
public class ChatController {

    private final ChatService chatService;
    private final IceBreakerService iceBreakerService;
    private final UserRepository userRepository;

    @GetMapping
    public ResponseEntity<List<ChatResponse>> getChats() {
        Long userId = requireCurrentUserId();
        return ResponseEntity.ok(chatService.getChats(userId));
    }

    @GetMapping("/{id}/messages")
    public ResponseEntity<Page<ChatMessageResponse>> getMessages(
            @PathVariable Long id,
            Pageable pageable
    ) {
        Long userId = requireCurrentUserId();
        return ResponseEntity.ok(chatService.getMessages(id, userId, pageable));
    }

    @PostMapping("/{id}/messages")
    public ResponseEntity<ChatMessageResponse> sendMessage(
            @PathVariable Long id,
            @Valid @RequestBody SendMessageRequest request
    ) {
        Long userId = requireCurrentUserId();
        return ResponseEntity.ok(chatService.sendMessage(id, userId, request.text()));
    }

    @GetMapping("/{id}/icebreakers")
    public ResponseEntity<IceBreakerResponse> getIceBreakers(@PathVariable Long id) {
        Long userId = requireCurrentUserId();
        return ResponseEntity.ok(iceBreakerService.getIceBreakers(id, userId));
    }

    @PutMapping("/{id}/read")
    public ResponseEntity<Void> markAsRead(@PathVariable Long id) {
        Long userId = requireCurrentUserId();
        chatService.markAsRead(id, userId);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteChat(@PathVariable Long id) {
        Long userId = requireCurrentUserId();
        chatService.deleteChat(id, userId);
        return ResponseEntity.noContent().build();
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
