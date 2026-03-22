# Code Review Report — JOIN Backend & Frontend

**Дата:** 2026-03-21  
**Ревьюер:** Senior Code Reviewer  
**Охват:** `/opt/join/back/src/` (154 Java файла), `/opt/join/front/src/`

---

## 🔴 CRITICAL

### CR-001: Репозитории инжектятся напрямую в Controllers (нарушение архитектуры)
**Файлы:**
- `GroupChatController.java` → `UserRepository`
- `EventController.java` → `UserRepository`
- `NotificationController.java` → `UserRepository`
- `GroupController.java` → `UserRepository`
- `MatchController.java` → `UserRepository`
- `SupportController.java` → `UserRepository`
- `LikeController.java` → `UserRepository`
- `ChatController.java` → `UserRepository`
- `UniversityController.java` → `UniversityRepository`
- `AdminController.java` → множество репозиториев (6 штук!)

**Проблема:** Нарушение принципа разделения слоёв (Layer Separation). Controller не должен работать с Repository напрямую — только через Service. При этом паттерн `requireCurrentUserId()` повторяется в каждом контроллере по-отдельному через `UserRepository`.

**Решение:** Вынести `getCurrentUser()`/`getCurrentUserId()` в `BaseAuthController` или создать `UserContextService`. Все операции с репозиториями перенести в Service слой.

**Риск:** Высокий — бизнес-логика размазана по Controllers, сложно тестировать, высокий coupling.

---

## 🟡 WARNING

### W-001: Default admin password `change_me`
**Файл:** `SecurityConfig.java:70`
```java
@Value("${admin.password:change_me}") String adminPassword
```
**Проблема:** Если переменная `admin.password` не задана в продакшне — используется слабый дефолтный пароль. 

**Решение:** Убрать дефолтное значение, сделать обязательным:
```java
@Value("${admin.password}") String adminPassword
```

**Риск:** Высокий в случае misconfiguration в prod.

---

### W-002: Hardcoded DB credentials в local profile
**Файл:** `application.yml` (local profile)
```yaml
url: jdbc:postgresql://localhost:5432/join_db
username: join_user
password: join_password
```
**Проблема:** Захардкожены credentials для локальной разработки. Не критично для dev, но нежелательно в production-adjacent конфигурации.

**Решение:** Использовать `.env` файл + `.env.example` для документирования. В `docker-compose.yml` (dev) уже используется `${POSTGRES_PASSWORD}` — хорошо.

---

### W-003: CORS — разрешены все origins (`*`)
**Файл:** `CorsConfig.java:15`
```java
configuration.setAllowedOriginPatterns(List.of("*"));
```
**Проблема:** В продакшне CORS должен ограничивать origins до конкретных доменов. Широкий `*` с `allowCredentials=true` — потенциальный security risk.

**Решение:** В prod-профиле ограничить origins конкретными доменами:
```yaml
cors:
  allowed-origins: ${CORS_ALLOWED_ORIGINS:https://yourdomain.com}
```

---

### W-004: `test-bot-token` как дефолт telegram token
**Файл:** `application.yml:8`
```yaml
bot-token: ${TELEGRAM_BOT_TOKEN:test-bot-token}
```
**Проблема:** Если `TELEGRAM_BOT_TOKEN` не задан — используется `test-bot-token`. В лучшем случае — сломанная функциональность, в худшем — неожиданное поведение.

**Решение:** Убрать дефолт или завалить startup если токен не задан.

---

### W-005: Hardcoded `join_password` в `docker-compose.yml` (dev)
**Файл:** `/opt/join/back/docker-compose.yml`
```yaml
POSTGRES_PASSWORD: join_password
```
**Проблема:** Dev `docker-compose.yml` имеет захардкоженный пароль. При случайном деплое в prod — риск.

**Решение:** Использовать `.env` файл даже для dev-docker-compose.

---

### W-006: `@Transactional(transactionManager = "transactionManager")` везде
**Файлы:** `GroupService.java`, `NotificationService.java`, `MatchService.java` и др.

**Проблема:** Явное указание `transactionManager = "transactionManager"` избыточно — это дефолтный менеджер Spring. Нет смысла в явном указании, увеличивает шум.

**Решение:** Использовать просто `@Transactional` / `@Transactional(readOnly = true)`.

---

## 🟢 SUGGESTIONS

### S-001: Паттерн `requireCurrentUserId()` дублируется в 8+ контроллерах
Каждый контроллер реализует идентичный метод получения текущего пользователя. Всё уже хорошо реализовано в `BaseAuthController` — нужно просто расширять его.

**Решение:** Все контроллеры должны наследовать `BaseAuthController` и использовать его методы.

---

### S-002: `AdminController` нарушает Single Responsibility
AdminController имеет 6 инжектированных репозиториев и обрабатывает Events, Users, EventLikes, Matches, Chats, ChatMessages. Это God Object.

**Решение:** Разбить на `AdminEventController`, `AdminUserController`, `AdminChatController` и т.д., каждый с соответствующим Service.

---

### S-003: `EventService` — удалён неиспользуемый import `java.util.stream.Collectors`
✅ **Исправлено** в рамках этого ревью.

---

### S-004: `KudaGoParser` — удалён неиспользуемый import `java.math.BigDecimal`
✅ **Исправлено** в рамках этого ревью.

---

### S-005: Frontend — единственный `console.warn` в `main.tsx` допустим
`console.warn('Telegram SDK initialization failed...')` — это intentional fallback для dev-режима вне Telegram. Оставить как есть.

---

### S-006: Отсутствие индексов на основные FK в ключевых entities
`Event`, `Match`, `ChatMessage`, `User` не имеют явных `@Index` в `@Table`. При росте данных возможны медленные JOINs.

**Рекомендация:** Добавить индексы на внешние ключи и поля фильтрации (статус, дата, telegramId).

---

## Итого

| Тип | Количество |
|-----|-----------|
| 🔴 CRITICAL | 1 |
| 🟡 WARNING | 5 |
| 🟢 SUGGESTIONS | 6 |

**Исправлено автоматически:**
- `EventService.java` — удалён `import java.util.stream.Collectors`
- `KudaGoParser.java` — удалён `import java.math.BigDecimal`

**Приоритет исправлений:**
1. CR-001: Вынести логику авторизации в `BaseAuthController`, убрать репозитории из контроллеров
2. W-001: Убрать дефолт пароль администратора
3. W-003: Ограничить CORS в prod
