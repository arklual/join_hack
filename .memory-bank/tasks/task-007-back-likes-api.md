# Backend: Лайки мероприятий

## Контекст
Пользователь может лайкать мероприятия (нажатие на сердечко в карточке). Лайкнутые мероприятия отображаются в разделе "Лайки". Лайк можно снять. Лайки также являются основой для матчинга — матч возможен только если оба пользователя лайкнули одно и то же мероприятие.

## Задача
- Создать entity `EventLike` с полями: id, userId, eventId, createdAt
- Создать Liquibase changeset для таблицы `event_likes` (уникальный индекс на userId + eventId)
- Создать `EventLikeRepository`
- Создать `LikeService` с методами: `like(userId, eventId)`, `unlike(userId, eventId)`, `getLikedEvents(userId, pageable)`, `isLiked(userId, eventId)`
- Создать эндпоинты:
  - `POST /api/events/{id}/like` — поставить лайк
  - `DELETE /api/events/{id}/like` — снять лайк
  - `GET /api/events/liked` — список лайкнутых мероприятий (пагинация)
- В ответе `EventCardResponse` добавить поле `liked: boolean` для текущего пользователя

## Блокеры
- `task-005-back-event-entity-api.md` — нужна сущность Event
- `task-004-back-user-entity-registration.md` — нужна сущность User

## Чеклист приёмки
- [ ] Лайк ставится и сохраняется в БД
- [ ] Повторный лайк — идемпотентный (не создаёт дубль)
- [ ] Unlike удаляет лайк
- [ ] GET /api/events/liked возвращает только лайкнутые мероприятия
- [ ] В карточках афиши отображается статус лайка текущего пользователя
- [ ] Тесты написаны и проходят
