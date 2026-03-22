package com.join.back.config;

import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.*;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

/**
 * Автоматическая настройка Telegram бота при старте приложения:
 * - Устанавливает кнопку меню (Menu Button) для открытия Mini App
 * - Устанавливает команды бота (/start, /help)
 */
@Configuration
public class TelegramBotMenuConfig {

    private static final Logger log = LoggerFactory.getLogger(TelegramBotMenuConfig.class);
    private static final String TELEGRAM_API = "https://api.telegram.org/bot";

    @Value("${telegram.bot-token}")
    private String botToken;

    @Value("${telegram.webapp-url:}")
    private String webappUrl;

    @Value("${telegram.webhook-url:}")
    private String webhookUrl;

    @PostConstruct
    public void setupBotMenu() {
        if ("test-bot-token".equals(botToken) || botToken == null || botToken.isBlank()) {
            log.warn("Telegram bot token not configured — skipping bot menu setup");
            return;
        }
        if (webappUrl == null || webappUrl.isBlank()) {
            log.info("telegram.webapp-url not set — skipping bot menu auto-setup. " +
                     "Use scripts/setup-telegram-bot.sh for manual setup.");
            return;
        }

        RestTemplate restTemplate = new RestTemplate();
        String apiBase = TELEGRAM_API + botToken;

        try {
            // 1. Установить кнопку меню (Web App)
            setupMenuButton(restTemplate, apiBase);

            // 2. Установить команды
            setupCommands(restTemplate, apiBase);

            // 3. Установить webhook
            setupWebhook(restTemplate, apiBase);

            log.info("✅ Telegram bot menu configured successfully for webapp: {}", webappUrl);
        } catch (Exception e) {
            log.error("Failed to configure Telegram bot menu: {}", e.getMessage());
        }
    }

    private void setupMenuButton(RestTemplate restTemplate, String apiBase) {
        Map<String, Object> webApp = Map.of("url", webappUrl);
        Map<String, Object> menuButton = Map.of(
                "type", "web_app",
                "text", "🎉 Открыть JOIN",
                "web_app", webApp
        );
        Map<String, Object> body = Map.of("menu_button", menuButton);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        ResponseEntity<String> response = restTemplate.exchange(
                apiBase + "/setChatMenuButton",
                HttpMethod.POST,
                new HttpEntity<>(body, headers),
                String.class
        );

        if (response.getStatusCode().is2xxSuccessful()) {
            log.info("Telegram menu button set: '🎉 Открыть JOIN' → {}", webappUrl);
        }
    }

    private void setupCommands(RestTemplate restTemplate, String apiBase) {
        List<Map<String, String>> commands = List.of(
                Map.of("command", "start", "description", "Запустить приложение JOIN"),
                Map.of("command", "help", "description", "Помощь и информация")
        );
        Map<String, Object> body = Map.of("commands", commands);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        restTemplate.exchange(
                apiBase + "/setMyCommands",
                HttpMethod.POST,
                new HttpEntity<>(body, headers),
                String.class
        );

        log.info("Telegram bot commands set: /start, /help");
    }

    private void setupWebhook(RestTemplate restTemplate, String apiBase) {
        if (webhookUrl == null || webhookUrl.isBlank()) {
            log.info("telegram.webhook-url not set — skipping webhook setup");
            return;
        }

        String fullWebhookUrl = webhookUrl + "/api/telegram/webhook";
        Map<String, Object> body = Map.of(
                "url", fullWebhookUrl,
                "allowed_updates", List.of("message")
        );

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        ResponseEntity<String> response = restTemplate.exchange(
                apiBase + "/setWebhook",
                HttpMethod.POST,
                new HttpEntity<>(body, headers),
                String.class
        );

        if (response.getStatusCode().is2xxSuccessful()) {
            log.info("Telegram webhook set: {}", fullWebhookUrl);
        }
    }
}
