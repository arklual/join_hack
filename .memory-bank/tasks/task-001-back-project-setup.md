# Backend: Инициализация проекта

## Контекст
JOIN — Telegram mini-app для поиска компаньонов на мероприятия. Backend на Java (Spring Boot).
Проект находится в директории `back/`. Это первая задача — без неё невозможна любая backend-работа.

## Задача
Создать Spring Boot проект в директории `back/` со следующей конфигурацией:
- Java 17+, Spring Boot 3.x, Gradle или Maven (на усмотрение)
- Зависимости: Spring Web, Spring Data JPA, Spring Security, PostgreSQL driver, Liquibase, Lombok, MapStruct, WebSocket (STOMP)
- Настроить структуру пакетов: `web/controller`, `service`, `repository`, `model/entity`, `model/dto`, `config`, `security`
- Настроить `application.yml` с профилями (local, dev)
- Настроить Liquibase (пустой master changelog)
- Настроить CORS для Telegram Mini App (разрешить origin от Telegram)
- Docker Compose файл с PostgreSQL для локальной разработки

## Блокеры
Нет блокеров.

## Чеклист приёмки
- [ ] Проект собирается без ошибок
- [ ] Приложение стартует и отвечает на health-check endpoint
- [ ] Liquibase master changelog подключён
- [ ] Docker Compose поднимает PostgreSQL
- [ ] Структура пакетов соответствует конвенции (контроллеры в `web/controller`)
