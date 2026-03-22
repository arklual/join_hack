package com.join.back.web.controller;

import com.fasterxml.jackson.databind.JsonNode;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

/**
 * Обработчик Telegram Webhook — принимает входящие обновления от Telegram
 * и отвечает на команды /start и /help.
 */
@RestController
@RequestMapping("/api/telegram")
public class TelegramWebhookController {

    private static final Logger log = LoggerFactory.getLogger(TelegramWebhookController.class);
    private static final String TELEGRAM_API = "https://api.telegram.org/bot";

    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${telegram.bot-token}")
    private String botToken;

    @Value("${telegram.webapp-url:}")
    private String webappUrl;

    @PostMapping("/webhook")
    public ResponseEntity<String> handleWebhook(@RequestBody JsonNode update) {
        try {
            if (update.has("message")) {
                JsonNode message = update.get("message");
                long chatId = message.get("chat").get("id").asLong();
                String text = message.has("text") ? message.get("text").asText() : "";

                if (text.equals("/start") || text.startsWith("/start ")) {
                    sendStartMessage(chatId);
                } else if (text.equals("/help")) {
                    sendHelpMessage(chatId);
                }
            }
        } catch (Exception e) {
            log.error("Error processing Telegram webhook: {}", e.getMessage(), e);
        }

        return ResponseEntity.ok("ok");
    }

    private void sendStartMessage(long chatId) {
        String welcomeText = """
                👋 Привет! Добро пожаловать в JOIN!

                JOIN — это приложение для поиска мероприятий и знакомств. Здесь ты можешь находить интересные события, ставить лайки и общаться с людьми рядом.

                ⚙️Как открыть приложение:

                1. Нажми кнопку «Присоединиться к JOIN» ниже
                2. Или нажми кнопку « Открыть JOIN» в меню бота (слева от поля ввода)

                Удачных знакомств! 🎉""";

        Map<String, Object> webApp = Map.of("url", webappUrl);
        Map<String, Object> joinButton = Map.of(
                "text", "🚀 Присоединиться к JOIN",
                "web_app", webApp
        );

        Map<String, Object> inlineKeyboard = Map.of(
                "inline_keyboard", List.of(
                        List.of(joinButton)
                )
        );

        Map<String, Object> body = Map.of(
                "chat_id", chatId,
                "text", welcomeText,
                "reply_markup", inlineKeyboard
        );

        sendTelegramRequest("/sendMessage", body);
        log.info("Sent welcome message to chat {}", chatId);
    }

    private void sendHelpMessage(long chatId) {
        String helpText = """
                ℹ️ *JOIN — Помощь*

                JOIN — приложение для поиска мероприятий и знакомств.

                *Как открыть приложение:*
                • Нажми кнопку *«🎉 Открыть JOIN»* в меню бота (слева от поля ввода сообщения)
                • Или отправь /start и нажми кнопку *«Присоединиться к JOIN»*

                *Что можно делать в приложении:*
                • 🔍 Искать мероприятия в своём городе
                • ❤️ Ставить лайки и находить пары
                • 💬 Общаться в чатах
                • 👥 Вступать в группы по интересам

                По вопросам и предложениям — пиши в поддержку внутри приложения.""";

        Map<String, Object> body = Map.of(
                "chat_id", chatId,
                "text", helpText,
                "parse_mode", "Markdown"
        );

        sendTelegramRequest("/sendMessage", body);
    }

    private void sendTelegramRequest(String method, Map<String, Object> body) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        restTemplate.exchange(
                TELEGRAM_API + botToken + method,
                HttpMethod.POST,
                new HttpEntity<>(body, headers),
                String.class
        );
    }
}
