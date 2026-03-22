# Frontend: Инициализация проекта

## Контекст
JOIN — Telegram mini-app. Frontend на React, работает внутри Telegram WebApp.
Проект находится в директории `front/`.

## Задача
Создать React-проект в директории `front/`:
- React 18+, TypeScript, Vite
- Подключить Telegram Mini App SDK (`@telegram-apps/sdk-react` или `@twa-dev/sdk`)
- Настроить роутинг (React Router)
- Настроить базовую структуру директорий: `pages/`, `components/`, `api/`, `hooks/`, `types/`, `assets/`
- Настроить HTTP-клиент (axios или fetch wrapper) с базовым URL бэкенда
- Настроить передачу Telegram `initData` в заголовках запросов к backend
- Базовые стили: CSS Modules или styled-components, адаптация под мобильный экран

## Блокеры
Нет блокеров.

## Чеклист приёмки
- [ ] Проект собирается без ошибок (`npm run build`)
- [ ] Dev-сервер стартует и отображает пустую страницу
- [ ] Telegram Mini App SDK подключён и инициализирован
- [ ] HTTP-клиент настроен с передачей initData
- [ ] Роутинг работает (переходы между пустыми страницами)
