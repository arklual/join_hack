package com.join.back.web.controller;

import com.join.back.model.dto.GroupChatMessageResponse;
import com.join.back.model.dto.IceBreakerResponse;
import com.join.back.model.dto.SendGroupMessageRequest;
import com.join.back.model.entity.User;
import com.join.back.repository.UserRepository;
import com.join.back.security.TelegramAuthenticationToken;
import com.join.back.service.GroupService;
import com.join.back.service.IceBreakerService;
import jakarta.persistence.EntityNotFoundException;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/group-chats")
@RequiredArgsConstructor
public class GroupChatController {

    private final GroupService groupService;
    private final IceBreakerService iceBreakerService;
    private final UserRepository userRepository;

    @GetMapping("/{groupChatId}/messages")
    public ResponseEntity<Page<GroupChatMessageResponse>> getMessages(
            @PathVariable Long groupChatId,
            Pageable pageable
    ) {
        Long userId = requireCurrentUserId();
        return ResponseEntity.ok(groupService.getGroupMessages(groupChatId, userId, pageable));
    }

    @GetMapping("/{groupChatId}/icebreakers")
    public ResponseEntity<IceBreakerResponse> getIceBreakers(@PathVariable Long groupChatId) {
        Long userId = requireCurrentUserId();
        return ResponseEntity.ok(iceBreakerService.getGroupIceBreakers(groupChatId, userId));
    }

    @PostMapping("/{groupChatId}/messages")
    public ResponseEntity<GroupChatMessageResponse> sendMessage(
            @PathVariable Long groupChatId,
            @Valid @RequestBody SendGroupMessageRequest request
    ) {
        Long userId = requireCurrentUserId();
        GroupChatMessageResponse response = groupService.sendGroupMessage(groupChatId, userId, request.text());
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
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
