package com.join.back.web.controller;

import com.join.back.model.dto.EventCardResponse;
import com.join.back.model.dto.EventDetailResponse;
import com.join.back.model.dto.EventFilterRequest;
import com.join.back.model.entity.EventType;
import com.join.back.model.entity.User;
import com.join.back.repository.UserRepository;
import com.join.back.security.TelegramAuthenticationToken;
import com.join.back.service.EventService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Collections;
import java.util.List;

@RestController
@RequestMapping("/api/events")
@RequiredArgsConstructor
public class EventController {

    private final EventService eventService;
    private final UserRepository userRepository;

    @GetMapping
    public ResponseEntity<Page<EventCardResponse>> getEvents(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) LocalDate dateFrom,
            @RequestParam(required = false) LocalDate dateTo,
            @RequestParam(required = false) List<EventType> type,
            @RequestParam(required = false) List<Long> tagIds,
            Pageable pageable
    ) {
        EventFilterRequest filter = new EventFilterRequest(search, minPrice, maxPrice, dateFrom, dateTo, type, tagIds);
        Long userId = getCurrentUserId();
        return ResponseEntity.ok(eventService.getEvents(filter, pageable, userId));
    }

    @GetMapping("/recommended")
    public ResponseEntity<List<EventCardResponse>> getRecommendedEvents(
            @RequestParam(defaultValue = "6") int limit
    ) {
        Long userId = getCurrentUserId();
        if (userId == null) {
            return ResponseEntity.ok(Collections.emptyList());
        }
        return ResponseEntity.ok(eventService.getRecommendedEvents(userId, limit));
    }

    @GetMapping("/{id}")
    public ResponseEntity<EventDetailResponse> getEventById(@PathVariable Long id) {
        Long userId = getCurrentUserId();
        return ResponseEntity.ok(eventService.getEventById(id, userId));
    }

    private Long getCurrentUserId() {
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
