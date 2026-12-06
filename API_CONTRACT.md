# API_CONTRACT.md — Device Fingerprint
Источник истины для интеграции Frontend ↔ Backend.
Любое изменение формы JSON — сначала здесь, потом в коде. PR с меткой `contract`.

## 1. Модель данных (backend)
### Event
- id: int (PK)
- name: string
- slug: string (unique)
- created_at: datetime

### Visit
- id: int (PK)
- event: Event | null   # null = прямой заход
- fingerprint_hash: string (SHA-256, hex)
- raw_data: object      # сырые данные + распарсенный User-Agent
- created_at: datetime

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
- Числа — как есть (без локали), float — через repr.

### Response 201
{ "status": "ok", "visit_id": 42, "fingerprint_hash": "a1b2c3..." }

### Ошибки
- 400: { "status": "error", "errors": { "<field>": "<message>" } }
- 404: { "status": "error", "errors": { "detail": "Event not found" } }
- 500: { "status": "error", "errors": { "detail": "Internal error" } }

## 3. GET /api/events/<slug>/qr/
Возвращает PNG (Content-Type: image/png).
QR ведёт на: <PUBLIC_BASE_URL или request host>/event/<slug>?source=qr
- 404, если Event не найден.

## 4. Read-эндпоинты (для Admin-панели)
### 4.1. GET /api/visits/
Возвращает список всех посещений. Используется для дашборда.

**Response 200 (OK):**
```json
[
  {
    "id": 42,
    "event_slug": "den-otkrytyh-dverej",
    "event_name": "День открытых дверей",
    "public_url": "http://192.168.1.50:5173/event/den-otkrytyh-dverej?source=qr",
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
Примечание: Если визит прямой (event = null), поля event_slug, event_name и public_url возвращаются как null.

### 4.2. GET /api/events/
Возвращает список всех мероприятий. Используется для выпадающего списка при генерации QR-кода.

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

<<<<<<< HEAD
`public_url` собирается как `<app.public-base-url>/event/<slug>?source=qr`
(базовый URL — из `app.public-base-url`, по умолчанию `http://localhost:5173`).

=======
>>>>>>> origin/master
### 4.3. POST /api/events/
Создание нового мероприятия.
**Request:**
```json
{ "name": "День открытых дверей", "slug": "den-otkrytyh-dverej" }
```

**Response 201 (Created):**
```json
<<<<<<< HEAD
{
  "id": 1,
  "name": "День открытых дверей",
  "slug": "den-otkrytyh-dverej",
  "created_at": "2026-12-06T10:00:00Z",
  "public_url": "http://localhost:5173/event/den-otkrytyh-dverej?source=qr"
}
```

**Правила:** `name` и `slug` обязательны; `slug` должен быть уникальным, иначе `400`:
```json
{ "status": "error", "errors": { "slug": "Slug already exists" } }
```
=======
{ "id": 1, "name": "День открытых дверей", "slug": "den-otkrytyh-dverej", "created_at": "..." }
```

**Правила:** `slug` должен быть уникальным, иначе `400`.
>>>>>>> origin/master

## 5. Соответствие frontend-типам
`client/src/types/fingerprint.type.ts` — зеркало раздела 2.
При изменении контракта правим оба места в одном PR (метка `contract`).

## 6. Контрольный пример (приёмка)
4 записи: 2 телефона (QR «День открытых дверей» + «Вебинар»), 2 компьютера («Вебинар» + прямой заход).
Хеши внутри пары совпадают. 3 записи с Event, 1 — event = null.