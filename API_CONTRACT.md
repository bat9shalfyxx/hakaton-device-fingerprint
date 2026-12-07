# API_CONTRACT.md — Device Fingerprint
Источник истины для интеграции Frontend ↔ Backend.
Любое изменение формы JSON — сначала здесь, потом в коде. PR с меткой `contract`.

## 1. Модель данных (backend)
### Event
- id: int (PK)
- name: string
- slug: string (unique)
- created_at: datetime (ISO-8601 UTC, например `2026-12-06T18:24:26Z`)

### Visit
- id: int (PK)
- event: Event | null   # null = прямой заход
- fingerprint_hash: string (SHA-256, hex)
- raw_data: object      # сырые данные; минимум — 10 полей fingerprint_data
- created_at: datetime (ISO-8601 UTC, например `2026-12-06T18:24:26Z`)

## 2. POST /api/visits/ — собрать слепок
### Request (JSON)
```json
{
  "event_slug": "den-otkrytyh-dverej",   // опционально
  "fingerprint_data": {
    "user_agent": "Mozilla/5.0...",
    "screen_width": 1920,
    "screen_height": 1080,
    "device_pixel_ratio": 2.5,
    "hardware_concurrency": 8,            // или null
    "device_memory": 16,                  // или null
    "platform": "Win32",
    "language": "ru-RU",
    "timezone": "Asia/Yekaterinburg",
    "touch_support": true
  }
}
```

### Правила
- `event_slug` отсутствует / null / "" / пробелы → нормализуем в null → Visit.event = null (прямой заход).
- `event_slug` передан, но Event не найден → 400 Bad Request (не 500, не игнор).
- Обязательные поля `fingerprint_data`: все, кроме `hardware_concurrency` и `device_memory` (они `number | null`).
- Неизвестные поля в `fingerprint_data` — игнорируем (forward-compat), но логируем в raw_data.

### Хеш (SHA-256, hex)
Считается ТОЛЬКО из этих 6 полей, в этом порядке, через "\n":
  platform, screen_width, screen_height, device_pixel_ratio, hardware_concurrency, device_memory
- null сериализуется строкой "null" (детерминированно).
- user_agent, language, timezone, touch_support в хеш НЕ входят.
- Числа — как есть (без локали), double — через `Double.toString`.

### Response 201
{ "status": "ok", "visit_id": 42, "fingerprint_hash": "a1b2c3..." }

### Ошибки
- 400: { "status": "error", "errors": { "<field>": "<message>" } }
- 400 (мероприятие не найдено): { "status": "error", "errors": { "event_slug": "Event not found" } }
- 500: { "status": "error", "errors": { "detail": "Internal error" } }

## 3. GET /api/events/<slug>/qr/
Возвращает PNG (Content-Type: image/png).
QR кодирует `public_url` мероприятия: `<app.public-base-url>/event/<slug>?source=qr`.
- 404, если Event не найден: `{ "status": "error", "errors": { "detail": "Event not found" } }`.
- 500 при ошибке генерации: `{ "status": "error", "errors": { "detail": "Internal error" } }`.

## 4. Эндпоинты для Admin-панели
### 4.1. GET /api/visits/
Возвращает список всех посещений. Используется для дашборда.
Сортировка: `created_at` по убыванию (новые сверху).

**Response 200 (OK):**
```json
[
  {
    "id": 42,
    "event_slug": "den-otkrytyh-dverej",
    "event_name": "День открытых дверей",
    "fingerprint_hash": "a1b2c3...",
    "raw_data": {
      "user_agent": "Mozilla/5.0...",
      "screen_width": 1920,
      "screen_height": 1080,
      "device_pixel_ratio": 2.5,
      "hardware_concurrency": 8,
      "device_memory": 16,
      "platform": "Win32",
      "language": "ru-RU",
      "timezone": "Asia/Yekaterinburg",
      "touch_support": true
    },
    "created_at": "2026-12-06T18:24:26Z"
  }
]
```
Примечание: Если визит прямой (event = null), поля event_slug и event_name возвращаются как null.
Поля `public_url` в визите нет: публичная ссылка принадлежит мероприятию (раздел 4.2).
`id` — идентификатор визита; в ответе `POST /api/visits/` тот же идентификатор называется `visit_id`.

### 4.2. GET /api/events/
Возвращает список всех мероприятий. Используется для выпадающего списка при генерации QR-кода.
Сортировка: `id` по возрастанию.

**Response 200 (OK):**
```json
[
  {
    "id": 1,
    "name": "День открытых дверей",
    "slug": "den-otkrytyh-dverej",
    "created_at": "2026-12-06T10:00:00Z",
    "public_url": "http://192.168.1.50:5173/event/den-otkrytyh-dverej?source=qr"
  }
]
```

`public_url` собирается как `<app.public-base-url>/event/<slug>?source=qr`
(базовый URL — из `app.public-base-url`, env `PUBLIC_BASE_URL`, по умолчанию `http://localhost:5173`).
`<slug>` в `public_url` кодируется как path segment (URL-encoding).

### 4.3. POST /api/events/
Создание нового мероприятия.
**Request:**
```json
{ "name": "День открытых дверей", "slug": "den-otkrytyh-dverej" }
```

**Response 201 (Created):**
```json
{
  "id": 1,
  "name": "День открытых дверей",
  "slug": "den-otkrytyh-dverej",
  "created_at": "2026-12-06T10:00:00Z",
  "public_url": "http://localhost:5173/event/den-otkrytyh-dverej?source=qr"
}
```

**Правила:**
- `name` и `slug` обязательны и обрезаются по краям; пустые значения → `400`:
  `{ "status": "error", "errors": { "name": "Name is required", "slug": "Slug is required" } }`
- `slug` должен быть уникальным, иначе `400`:
  `{ "status": "error", "errors": { "slug": "Slug already exists" } }`
- `slug` — непустая строка; в `public_url` кодируется как path segment.

### 4.4. DELETE /api/events/{id}
Удаляет мероприятие. Связанные визиты остаются в базе, но их `event_slug` и `event_name` становятся `null`.

**Response 204 (No Content).**

- 404, если Event не найден: `{ "status": "error", "errors": { "detail": "Event not found" } }`.
- Визиты не удаляются каскадно: история посещений сохраняется.

## 5. Соответствие frontend-типам
`apps/client/src/types/fingerprint.type.ts` — зеркало раздела 2.
При изменении контракта правим оба места в одном PR (метка `contract`).

## 6. Контрольный пример (приёмка)
4 записи: 2 телефона (QR «День открытых дверей» + «Вебинар»), 2 компьютера («Вебинар» + прямой заход).
Хеши внутри пары совпадают. 3 записи с Event, 1 — event = null.

## 7. Общие ошибки (любой эндпоинт)
Тело всегда `{ "status": "error", "errors": { "detail": "<message>" } }`.

| HTTP | detail | Когда |
|---|---|---|
| 400 | Malformed JSON request | тело не JSON или не соответствует ожидаемой структуре |
| 400 | Request body is required | у `POST /api/visits/` пустое тело |
| 404 | Not found | неизвестный маршрут |
| 405 | Method not allowed | метод не поддерживается; заголовок `Allow` |
| 415 | Unsupported media type | `Content-Type` не `application/json`; заголовок `Accept` |
| 500 | Internal error | непредвиденная ошибка |

Ошибки полей (раздел 2) остаются 400 с именем поля в `errors`.