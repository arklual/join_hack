#!/bin/bash
# Скрипт настройки Telegram бота для запуска Mini App через кнопку меню
# Использует Telegram Bot API напрямую (curl)
#
# Что делает:
# 1. Устанавливает кнопку меню (web_app) для открытия Mini App
# 2. Устанавливает команды бота (/start, /help)
# 3. Устанавливает описание бота
#
# Использование: ./setup-telegram-bot.sh [BOT_TOKEN] [WEBAPP_URL]
# Или задать через переменные окружения TELEGRAM_BOT_TOKEN и WEBAPP_URL

set -euo pipefail

# --- Config ---
BOT_TOKEN="${1:-${TELEGRAM_BOT_TOKEN:-}}"
WEBAPP_URL="${2:-${WEBAPP_URL:-https://join-afisha.ru}}"

if [ -z "$BOT_TOKEN" ]; then
    echo "❌ Ошибка: не указан BOT_TOKEN"
    echo "Использование: $0 <BOT_TOKEN> [WEBAPP_URL]"
    echo "Или: TELEGRAM_BOT_TOKEN=... $0"
    exit 1
fi

API="https://api.telegram.org/bot${BOT_TOKEN}"

echo "🤖 Настройка Telegram бота для JOIN Mini App"
echo "   URL: ${WEBAPP_URL}"
echo ""

# --- 1. Проверяем бота ---
echo "1️⃣  Проверяю бота..."
BOT_INFO=$(curl -sf "${API}/getMe")
BOT_NAME=$(echo "$BOT_INFO" | grep -o '"first_name":"[^"]*"' | cut -d'"' -f4)
BOT_USERNAME=$(echo "$BOT_INFO" | grep -o '"username":"[^"]*"' | cut -d'"' -f4)
echo "   ✅ Бот: ${BOT_NAME} (@${BOT_USERNAME})"
echo ""

# --- 2. Устанавливаем кнопку меню (Menu Button → Web App) ---
echo "2️⃣  Устанавливаю кнопку меню (Web App)..."
MENU_RESULT=$(curl -sf "${API}/setChatMenuButton" \
    -H "Content-Type: application/json" \
    -d "{
        \"menu_button\": {
            \"type\": \"web_app\",
            \"text\": \"🎉 Открыть JOIN\",
            \"web_app\": {
                \"url\": \"${WEBAPP_URL}\"
            }
        }
    }")

if echo "$MENU_RESULT" | grep -q '"ok":true'; then
    echo "   ✅ Кнопка меню установлена: '🎉 Открыть JOIN'"
else
    echo "   ❌ Ошибка: ${MENU_RESULT}"
    exit 1
fi
echo ""

# --- 3. Устанавливаем команды бота ---
echo "3️⃣  Устанавливаю команды бота..."
COMMANDS_RESULT=$(curl -sf "${API}/setMyCommands" \
    -H "Content-Type: application/json" \
    -d '{
        "commands": [
            {"command": "start", "description": "Запустить приложение JOIN"},
            {"command": "help", "description": "Помощь и информация"}
        ]
    }')

if echo "$COMMANDS_RESULT" | grep -q '"ok":true'; then
    echo "   ✅ Команды установлены: /start, /help"
else
    echo "   ❌ Ошибка: ${COMMANDS_RESULT}"
fi
echo ""

# --- 4. Устанавливаем описание бота ---
echo "4️⃣  Устанавливаю описание бота..."
curl -sf "${API}/setMyDescription" \
    -H "Content-Type: application/json" \
    -d '{
        "description": "JOIN — приложение для поиска мероприятий и знакомств. Находи события, ставь лайки и общайся с интересными людьми!"
    }' > /dev/null 2>&1

curl -sf "${API}/setMyShortDescription" \
    -H "Content-Type: application/json" \
    -d '{
        "short_description": "Мероприятия и знакомства 🎉"
    }' > /dev/null 2>&1

echo "   ✅ Описание установлено"
echo ""

# --- 5. Проверяем результат ---
echo "5️⃣  Проверяю настройки..."
MENU_CHECK=$(curl -sf "${API}/getChatMenuButton")
echo "   Кнопка меню: $(echo "$MENU_CHECK" | grep -o '"type":"[^"]*"' | cut -d'"' -f4)"
echo ""

echo "🎉 Готово! Бот настроен."
echo "   Откройте @${BOT_USERNAME} в Telegram — внизу будет кнопка '🎉 Открыть JOIN'"
echo "   Нажатие на кнопку откроет Mini App: ${WEBAPP_URL}"
