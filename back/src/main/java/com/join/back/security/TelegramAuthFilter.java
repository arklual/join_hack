package com.join.back.security;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Map;

@Slf4j
@RequiredArgsConstructor
public class TelegramAuthFilter extends OncePerRequestFilter {

    private static final String INIT_DATA_HEADER = "X-Telegram-Init-Data";

    private final String botToken;
    private final TelegramInitDataValidator initDataValidator;
    private final ObjectMapper objectMapper;

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {
        String initData = request.getHeader(INIT_DATA_HEADER);

        if (initData != null && !initData.isEmpty()) {
            log.info("AUTH: received initData for {} {}, length={}", request.getMethod(), request.getRequestURI(), initData.length());

            if (initDataValidator.validate(initData, botToken)) {
                Map<String, String> params = initDataValidator.parseInitData(initData);
                String userJson = params.get("user");

                if (userJson != null) {
                    JsonNode userNode = objectMapper.readTree(userJson);

                    Long telegramId = userNode.get("id").asLong();
                    String firstName = userNode.has("first_name") ? userNode.get("first_name").asText() : "";
                    String lastName = userNode.has("last_name") ? userNode.get("last_name").asText() : "";
                    String username = userNode.has("username") ? userNode.get("username").asText() : "";

                    TelegramAuthenticationToken authentication =
                            new TelegramAuthenticationToken(telegramId, firstName, lastName, username);
                    SecurityContextHolder.getContext().setAuthentication(authentication);
                    log.info("AUTH: OK — telegramId={}, username={}", telegramId, username);
                } else {
                    log.warn("AUTH: initData valid but 'user' field missing");
                }
            } else {
                log.warn("AUTH: initData validation FAILED for {} {} (botToken length={})",
                        request.getMethod(), request.getRequestURI(), botToken.length());
            }
        } else {
            log.warn("AUTH: no X-Telegram-Init-Data header for {} {}", request.getMethod(), request.getRequestURI());
        }

        filterChain.doFilter(request, response);
    }
}
