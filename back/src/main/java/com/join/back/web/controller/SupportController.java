package com.join.back.web.controller;

import com.join.back.model.dto.SendSupportMessageRequest;
import com.join.back.model.dto.SupportMessageResponse;
import com.join.back.model.dto.SupportTicketResponse;
import com.join.back.model.entity.User;
import com.join.back.repository.UserRepository;
import com.join.back.security.TelegramAuthenticationToken;
import com.join.back.service.SupportService;
import jakarta.persistence.EntityNotFoundException;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/support")
@RequiredArgsConstructor
public class SupportController {

    private final SupportService supportService;
    private final UserRepository userRepository;

    @GetMapping("/ticket")
    public ResponseEntity<SupportTicketResponse> getOrCreateTicket() {
        Long userId = requireCurrentUserId();
        return ResponseEntity.ok(supportService.getOrCreateTicket(userId));
    }

    @GetMapping("/ticket/messages")
    public ResponseEntity<Page<SupportMessageResponse>> getMessages(Pageable pageable) {
        Long userId = requireCurrentUserId();
        return ResponseEntity.ok(supportService.getMessages(userId, pageable));
    }

    @PostMapping("/ticket/messages")
    public ResponseEntity<SupportMessageResponse> sendMessage(
            @Valid @RequestBody SendSupportMessageRequest request
    ) {
        Long userId = requireCurrentUserId();
        return ResponseEntity.ok(supportService.sendUserMessage(userId, request));
    }

    @PutMapping("/ticket/read")
    public ResponseEntity<Void> markRead() {
        Long userId = requireCurrentUserId();
        supportService.markReadByUser(userId);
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
