package com.join.back.web.controller;

import com.join.back.model.dto.CreateGroupRequest;
import com.join.back.model.dto.GroupResponse;
import com.join.back.model.dto.GroupStatsResponse;
import com.join.back.model.dto.JoinGroupResponse;
import com.join.back.model.dto.LeaveGroupResponse;
import com.join.back.model.entity.User;
import com.join.back.repository.UserRepository;
import com.join.back.security.TelegramAuthenticationToken;
import com.join.back.service.GroupService;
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
@RequiredArgsConstructor
public class GroupController {

    private final GroupService groupService;
    private final UserRepository userRepository;

    // POST /api/events/{eventId}/groups — create group
    @PostMapping("/api/events/{eventId}/groups")
    public ResponseEntity<GroupResponse> createGroup(
            @PathVariable Long eventId,
            @Valid @RequestBody CreateGroupRequest request
    ) {
        Long userId = requireCurrentUserId();
        GroupResponse response = groupService.createGroup(userId, eventId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // GET /api/events/{eventId}/groups — list open groups for event
    @GetMapping("/api/events/{eventId}/groups")
    public ResponseEntity<Page<GroupResponse>> getGroupsForEvent(
            @PathVariable Long eventId,
            Pageable pageable
    ) {
        return ResponseEntity.ok(groupService.getGroupsForEvent(eventId, pageable));
    }

    // GET /api/events/{eventId}/groups/stats — stats for event card
    @GetMapping("/api/events/{eventId}/groups/stats")
    public ResponseEntity<GroupStatsResponse> getGroupStats(@PathVariable Long eventId) {
        return ResponseEntity.ok(groupService.getGroupStats(eventId));
    }

    // GET /api/groups/{id} — group details
    @GetMapping("/api/groups/{id}")
    public ResponseEntity<GroupResponse> getGroup(@PathVariable Long id) {
        return ResponseEntity.ok(groupService.getGroupById(id));
    }

    // POST /api/groups/{id}/join — join group
    @PostMapping("/api/groups/{id}/join")
    public ResponseEntity<JoinGroupResponse> joinGroup(@PathVariable Long id) {
        Long userId = requireCurrentUserId();
        return ResponseEntity.ok(groupService.joinGroup(userId, id));
    }

    // POST /api/groups/{id}/leave — leave group
    @PostMapping("/api/groups/{id}/leave")
    public ResponseEntity<LeaveGroupResponse> leaveGroup(@PathVariable Long id) {
        Long userId = requireCurrentUserId();
        return ResponseEntity.ok(groupService.leaveGroup(userId, id));
    }

    // GET /api/groups/my — my groups
    @GetMapping("/api/groups/my")
    public ResponseEntity<Page<GroupResponse>> getMyGroups(Pageable pageable) {
        Long userId = requireCurrentUserId();
        return ResponseEntity.ok(groupService.getMyGroups(userId, pageable));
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
