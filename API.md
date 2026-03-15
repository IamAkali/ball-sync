# API для собеседования фронтендеров

## Задание

Создать два окна браузера, в каждом из которых отображается шарик. При перемещении шарика мышкой в одном окне - он должен синхронно двигаться во втором окне (и наоборот). Адаптировать под мобильные устройства.

Связь между окнами осуществляется через WebSocket.

## Base URL

```
https://app-test.fastfix.net.ru/hiring/api/v1
```

## REST API

### POST /auth/

Получение токена для подключения к WebSocket.

**Request:**
```json
{
  "room_id": "myroom123"
}
```

`room_id` (опционально) - идентификатор комнаты. Если не указан, генерируется автоматически.

**Response:**
```json
{
  "token": "abc123xyz...",
  "room_id": "myroom123",
  "user_id": "user456",
  "websocket_url": "wss://app-test.fastfix.net.ru/hiring/api/v1/ws/myroom123/?token=abc123xyz..."
}
```

**Пример:**
```javascript
const response = await fetch('https://app-test.fastfix.net.ru/hiring/api/v1/auth/', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ room_id: 'test-room' }),
});
const data = await response.json();
```

## WebSocket API

### Подключение

```
wss://app-test.fastfix.net.ru/hiring/api/v1/ws/{room_id}/?token={token}
```

### Сообщения клиент -> сервер

**Отправка позиции:**
```json
{
  "type": "position",
  "x": 150,
  "y": 200
}
```

**Ping:**
```json
{ "type": "ping" }
```

### Сообщения сервер -> клиент

**Позиция от другого пользователя:**
```json
{
  "type": "position",
  "x": 150,
  "y": 200,
  "user_id": "abc123"
}
```

**Пользователь присоединился:**
```json
{ "type": "user_joined", "user_id": "abc123" }
```

**Пользователь ушел:**
```json
{ "type": "user_left", "user_id": "abc123" }
```

**Pong:**
```json
{ "type": "pong" }
```

**Ошибка:**
```json
{ "type": "error", "message": "Invalid JSON" }
```

### Коды закрытия WebSocket

| Код  | Описание |
|------|----------|
| 4001 | Невалидный или отсутствующий токен |
| 4002 | Токен не соответствует room_id |

## Требования к решению

1. Два окна работают независимо
2. Движение шарика синхронизируется между окнами
3. Двусторонняя связь - оба окна могут управлять
4. Обработка ошибок и reconnect
5. Плавная анимация
