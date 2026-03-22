package com.join.back.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

/**
 * Отправляет уведомления пользователям в Telegram-чат от имени бота.
 */
@Service
public class TelegramNotificationService {

    private static final Logger log = LoggerFactory.getLogger(TelegramNotificationService.class);
    private static final String TELEGRAM_API = "https://api.telegram.org/bot";

    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${telegram.bot-token}")
    private String botToken;

    @Value("${telegram.webapp-url:}")
    private String webappUrl;

    /**
     * Отправляет уведомление о найденном напарнике в личный чат Telegram.
     *
     * @param telegramId    Telegram ID пользователя (= chatId для личного чата)
     * @param companionName имя найденного напарника
     * @param eventTitle    название мероприятия
     */
    public void sendMatchNotification(Long telegramId, String companionName, String eventTitle) {
        if (botToken == null || botToken.isBlank() || "test-bot-token".equals(botToken)) {
            log.warn("Telegram bot token not configured — skipping match notification");
            return;
        }

        String text = String.format(
                """
                🎉 Напарник найден!

                Тебе подобрали напарника на мероприятие «%s»!
                Твой напарник — *%s*

                Заходи в чат в приложении, чтобы узнать подробности и начать общение 👇""",
                escapeMarkdown(eventTitle),
                escapeMarkdown(companionName)
        );

        sendTelegramMessage(telegramId, text);
    }

    /**
     * Отправляет уведомление о новом сообщении в личном чате.
     */
    public void sendChatMessageNotification(Long telegramId, String senderName, String messageText) {
        if (botToken == null || botToken.isBlank() || "test-bot-token".equals(botToken)) {
            log.warn("Telegram bot token not configured — skipping message notification");
            return;
        }

        String preview = messageText.length() > 100 ? messageText.substring(0, 100) + "…" : messageText;

        String text = String.format(
                """
                💬 Новое сообщение от *%s*

                %s""",
                escapeMarkdown(senderName != null ? senderName : "Пользователь"),
                escapeMarkdown(preview)
        );

        sendTelegramMessage(telegramId, text);
    }

    /**
     * Отправляет уведомление о новом сообщении в групповом чате.
     */
    public void sendGroupMessageNotification(Long telegramId, String senderName, String groupEventTitle, String messageText) {
        if (botToken == null || botToken.isBlank() || "test-bot-token".equals(botToken)) {
            log.warn("Telegram bot token not configured — skipping group message notification");
            return;
        }

        String preview = messageText.length() > 100 ? messageText.substring(0, 100) + "…" : messageText;

        String text = String.format(
                """
                👥 Новое сообщение в группе «%s»

                *%s*: %s""",
                escapeMarkdown(groupEventTitle != null ? groupEventTitle : "Группа"),
                escapeMarkdown(senderName != null ? senderName : "Пользователь"),
                escapeMarkdown(preview)
        );

        sendTelegramMessage(telegramId, text);
    }

    private void sendTelegramMessage(Long telegramId, String text) {
        try {
            Map<String, Object> body;

            if (webappUrl != null && !webappUrl.isBlank()) {
                Map<String, Object> webApp = Map.of("url", webappUrl);
                Map<String, Object> openButton = Map.of(
                        "text", "💬 Открыть JOIN",
                        "web_app", webApp
                );
                Map<String, Object> inlineKeyboard = Map.of(
                        "inline_keyboard", List.of(List.of(openButton))
                );

                body = Map.of(
                        "chat_id", telegramId,
                        "text", text,
                        "parse_mode", "Markdown",
                        "reply_markup", inlineKeyboard
                );
            } else {
                body = Map.of(
                        "chat_id", telegramId,
                        "text", text,
                        "parse_mode", "Markdown"
                );
            }

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            restTemplate.exchange(
                    TELEGRAM_API + botToken + "/sendMessage",
                    HttpMethod.POST,
                    new HttpEntity<>(body, headers),
                    String.class
            );

            log.info("Sent message notification to Telegram user {}", telegramId);
        } catch (Exception e) {
            log.error("Failed to send message notification to Telegram user {}: {}",
                    telegramId, e.getMessage());
        }
    }

    private String escapeMarkdown(String text) {
        if (text == null) return "";
        return text
                .replace("_", "\\_")
                .replace("*", "\\*")
                .replace("[", "\\[")
                .replace("`", "\\`");
    }
}
