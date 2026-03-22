# Backend: Сущность мероприятия и API афиши

## Контекст
Афиша — основной экран приложения. Пользователь видит ленту карточек мероприятий.
Мероприятия загружаются из БД (предполагается, что данные наполняются администратором или парсером — это за рамками текущей задачи).

Карточка мероприятия содержит: фото, тип мероприятия, цену, название, дату и время, описание, ссылку на покупку билетов.

## Задача
- Создать entity `Event` с полями: id, title, description, type (enum — те же форматы что и интересы), imageUrl, price, date, time, ticketUrl, city, createdAt
- Создать Liquibase changeset для таблицы `events`
- Создать `EventRepository` с поддержкой пагинации
- Создать DTO: `EventCardResponse` (для ленты), `EventDetailResponse` (для детального экрана)
- Создать `EventService` с методами: `getEvents(filters, pageable)`, `getEventById(id)`
- Создать эндпоинты: `GET /api/events` (лента с пагинацией), `GET /api/events/{id}` (детальный экран)

## Блокеры
- `task-001-back-project-setup.md` — нужен проект с Liquibase

## Чеклист приёмки
- [ ] Liquibase changeset с preConditions создаёт таблицу events
- [ ] GET /api/events возвращает список карточек с пагинацией
- [ ] GET /api/events/{id} возвращает детальную информацию
- [ ] Маппинг entity -> DTO корректен (MapStruct)
- [ ] Тесты написаны и проходят
