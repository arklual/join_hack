package com.join.back.web.controller;

import com.join.back.model.dto.SearchCriteriaRequest;
import com.join.back.model.dto.SearchCriteriaResponse;
import com.join.back.security.TelegramAuthenticationToken;
import com.join.back.service.SearchCriteriaService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users/me/search-criteria")
@RequiredArgsConstructor
public class SearchCriteriaController {

    private final SearchCriteriaService searchCriteriaService;

    @PutMapping
    public ResponseEntity<Void> updateSearchCriteria(@RequestBody SearchCriteriaRequest request) {
        Long telegramId = getCurrentTelegramId();
        searchCriteriaService.updateSearchCriteria(telegramId, request);
        return ResponseEntity.ok().build();
    }

    @GetMapping
    public ResponseEntity<SearchCriteriaResponse> getSearchCriteria() {
        Long telegramId = getCurrentTelegramId();
        return ResponseEntity.ok(searchCriteriaService.getSearchCriteria(telegramId));
    }

    private Long getCurrentTelegramId() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication instanceof TelegramAuthenticationToken telegramAuth) {
            return telegramAuth.getTelegramId();
        }
        throw new IllegalStateException("User is not authenticated via Telegram");
    }
}
