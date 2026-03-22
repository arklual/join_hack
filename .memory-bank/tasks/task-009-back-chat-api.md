# Backend: Чаты и сообщения

## Контекст
После матча между пользователями создаётся чат, привязанный к мероприятию. В чате пользователи могут обмениваться текстовыми сообщениями для планирования совместного похода. Экран чатов также содержит "системный" чат с инструкцией по использованию сервиса (сверху списка).

## Задача
- Создать entity `Chat` с полями: id, user1Id, user2Id, eventId, matchId, createdAt
- Создать entity `ChatMessage` с полями: id, chatId, senderId, text, createdAt, isRead
- Создать Liquibase changesets для таблиц `chats` и `chat_messages`
- Создать `ChatService`:
  - `createChat(matchId, user1Id, user2Id, eventId)` — создание чата при матче
  - `getChats(userId)` — список чатов пользователя
  - `getMessages(chatId, userId, pageable)` — сообщения чата с пагинацией
  - `sendMessage(chatId, senderId, text)` — отправка сообщения
  - `markAsRead(chatId, userId)` — пометить сообщения как прочитанные
- Создать REST эндпоинты:
  - `GET /api/chats` — список чатов
  - `GET /api/chats/{id}/messages` — сообщения чата
  - `POST /api/chats/{id}/messages` — отправить сообщение
  - `PUT /api/chats/{id}/read` — пометить прочитанным
- Настроить WebSocket (STOMP) для real-time доставки сообщений
- Проверка доступа: пользователь может читать/писать только в свои чаты

## Блокеры
- `task-008-back-matching-logic.md` — чат создаётся при матче
- `task-001-back-project-setup.md` — нужен WebSocket (STOMP)

## Чеклист приёмки
- [ ] Чат создаётся при матче
- [ ] Список чатов возвращает только чаты текущего пользователя
- [ ] Сообщения отправляются и сохраняются
- [ ] WebSocket доставляет сообщения в real-time
- [ ] Пользователь не может получить доступ к чужим чатам
- [ ] Тесты написаны и проходят
