# Backend Handoff — Device Fingerprint

> Состояние на момент составления: ветка `master`, commit `b49f6c7`.
> Источник истины по JSON: [`API_CONTRACT.md`](API_CONTRACT.md).
> Аудитория: backend-разработчик, который продолжит проект.

## TL;DR

- Уже готовы: список/создание мероприятий, `public_url`, QR-код, список визитов для админки, единый формат ошибок.
- Главный пробел: **`POST /api/visits/` не реализован**. Без него фронтенд не может создать визит, а `GET /api/visits/` всегда пуст. Контрольный пример из 4 записей сейчас не воспроизводится.
- `FingerprintHasher` уже написан, но нигде не используется.
- Автотестов почти нет: только `contextLoads()`, и тот пишет в `data/app.db`.
- Backend CI фактически отключён: шаги сборки/тестов в workflow закомментированы.
- Vite proxy на фронте всё ещё смотрит на `localhost:8000`; backend работает на `8080`.

## 1. Стек

| Компонент | Версия / детали |
|---|---|
| Java | 25 |
| Spring Boot | 4.2.0 |
| Web | Spring Web MVC (`spring-boot-starter-webmvc`) |
| ORM | Spring Data JPA + Hibernate 7.4.15 |
| БД | SQLite + `org.hibernate.community.dialect.SQLiteDialect` |
| JSON | Jackson 3 — пакеты `tools.jackson.*`, аннотации `com.fasterxml.jackson.annotation` |
| Lombok | да |
| QR | zxing `core` + `javase` 3.5.3 |
| Сборка | Maven Wrapper 3.10.2 |
| Валидация | `spring-boot-starter-validation` отсутствует; проверки ручные |

Важно: это Spring Boot 4 / Jackson 3, поэтому примеры из интернета под Jackson 2 (`com.fasterxml.jackson.databind.ObjectMapper`) могут не компилироваться. Используйте `tools.jackson.databind.ObjectMapper`.

## 2. Структура пакетов

```
com.fingerprint.demo
├── common/exception
│   ├── ApiException.java
│   └── GlobalExceptionHandler.java
├── common/util
│   └── FingerprintHasher.java
├── event
│   ├── Event.java
│   ├── EventRepository.java
│   ├── EventService.java
│   ├── EventController.java
│   ├── EventDto.java
│   ├── CreateEventRequest.java
│   └── EventQrService.java
└── visit
    ├── Visit.java
    ├── VisitRepository.java
    ├── VisitService.java
    ├── VisitController.java
    └── VisitDto.java
```

### Ключевые файлы

- [EventController.java](apps/server/src/main/java/com/fingerprint/demo/event/EventController.java)
- [EventService.java](apps/server/src/main/java/com/fingerprint/demo/event/EventService.java)
- [EventQrService.java](apps/server/src/main/java/com/fingerprint/demo/event/EventQrService.java)
- [VisitController.java](apps/server/src/main/java/com/fingerprint/demo/visit/VisitController.java)
- [VisitService.java](apps/server/src/main/java/com/fingerprint/demo/visit/VisitService.java)
- [FingerprintHasher.java](apps/server/src/main/java/com/fingerprint/demo/common/util/FingerprintHasher.java)
- [GlobalExceptionHandler.java](apps/server/src/main/java/com/fingerprint/demo/common/exception/GlobalExceptionHandler.java)
- [application.yaml](apps/server/src/main/resources/application.yaml)
- [pom.xml](apps/server/pom.xml)

## 3. Модель данных

### Event (`events`)

| Поле | Тип | Ограничения |
|---|---|---|
| `id` | Long | PK, identity |
| `name` | String | not null |
| `slug` | String | not null, unique |
| `created_at` | LocalDateTime | `@CreationTimestamp`, not null |

### Visit (`visits`)

| Поле | Тип | Ограничения |
|---|---|---|
| `id` | Long | PK, identity |
| `event` | Event | nullable, `@ManyToOne(LAZY)` |
| `fingerprint_hash` | String(64) | not null |
| `raw_data` | String / TEXT | JSON-строка; в API отдаётся объектом |
| `created_at` | LocalDateTime | `@CreationTimestamp`, not null |

`event = null` — прямой заход. `public_url` в визите **отсутствует**: ссылка принадлежит мероприятию.

## 4. Реализованные эндпоинты

| Метод | Путь | Ответ | Детали |
|---|---|---|---|
| `GET` | `/api/events/` | 200 | Сортировка по `id` возрастанию; `EventDto` c `public_url` |
| `POST` | `/api/events/` | 201 / 400 | `name`, `slug`; trim; пустые поля → 400; занятый slug → 400 |
| `GET` | `/api/events/{slug}/qr/` | 200 PNG / 404 / 500 | QR 320×320, error correction M; кодирует `public_url` |
| `GET` | `/api/visits/` | 200 | Новые сверху; `event_slug`/`event_name`; `raw_data` объектом; без `public_url` |
| `POST` | `/api/visits/` | — | **не реализован** |

Контроллеры принимают и `/api/events/`, и `/api/events` (trailing slash support).

### `EventDto`

```json
{
  "id": 1,
  "name": "День открытых дверей",
  "slug": "den-otkrytyh-dverej",
  "created_at": "2026-12-06T10:00:00Z",
  "public_url": "http://localhost:5173/event/den-otkrytyh-dverej?source=qr"
}
```

`public_url`:

```
<app.public-base-url>/event/<slug>?source=qr
```

- базовый URL — `app.public-base-url` (env `PUBLIC_BASE_URL`, default `http://localhost:5173`);
- trailing slash у base обрезается;
- slug кодируется как path segment (`UriUtils.encodePathSegment`).

### `VisitDto`

```json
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
```

Для прямого захода `event_slug` и `event_name` — `null`.

## 5. Конфигурация

[`application.yaml`](apps/server/src/main/resources/application.yaml):

```yaml
spring:
  datasource:
    url: jdbc:sqlite:./data/app.db?busy_timeout=5000
  jpa:
    database-platform: org.hibernate.community.dialect.SQLiteDialect
    hibernate:
      ddl-auto: update
    show-sql: true

app:
  public-base-url: ${PUBLIC_BASE_URL:http://localhost:5173}
```

Особенности:

- Папка `apps/server/data/` не хранится в git (`.gitignore`: `data/`, `*.db`). На чистом клоне её нужно создать.
- `ddl-auto: update` — схема обновляется автоматически, миграций нет.
- `show-sql: true` — только для разработки.
- SQLite имеет ограничения по конкурентной записи; `busy_timeout=5000` уже задан.

## 6. Обработка ошибок

Формат ответа:

```json
{ "status": "error", "errors": { "<field>": "<message>" } }
```

| Код | Когда |
|---|---|
| 400 | Невалидные поля, пустые `name`/`slug`, неизвестный Event в `POST /api/visits/` |
| 404 | Event не найден для QR, неизвестный маршрут |
| 500 | Непредвиденная ошибка / ошибка генерации QR |

- `ApiException` хранит `HttpStatus` и `Map<String,String>` ошибок.
- `GlobalExceptionHandler` покрывает `BindException`, `HttpMessageNotReadableException`, `MethodArgumentTypeMismatchException`, `MissingServletRequestParameterException`, `ApiException`, `ResponseStatusException`, `NoHandlerFoundException`/`NoResourceFoundException`, `Exception`.
- Обработчик `BindException` готов к Bean Validation, но зависимости валидации пока нет.

## 7. Ключевые технические решения

- `GET /api/visits/` использует `@EntityGraph(attributePaths = "event")` — без N+1 и `LazyInitializationException`.
- `raw_data` в БД — строка; в `VisitDto` — `JsonNode`. Невалидный JSON логируется и превращается в `{}`.
- `created_at` в API — `Instant` (ISO-8601 UTC с `Z`); в сущности — `LocalDateTime`, конвертация через `ZoneId.systemDefault()`.
- Создание события: `saveAndFlush` + обработка `DataIntegrityViolationException` на случай гонки по unique slug.
- QR генерируется на каждый запрос; кэширования нет.

## 8. Главный пробел: `POST /api/visits/`

Контракт: [`API_CONTRACT.md`, раздел 2](API_CONTRACT.md).

### Что нужно сделать

1. **DTO запроса**
   - `event_slug` — optional string;
   - `fingerprint_data` — 10 полей:
     `user_agent`, `screen_width`, `screen_height`, `device_pixel_ratio`,
     `hardware_concurrency` (nullable), `device_memory` (nullable),
     `platform`, `language`, `timezone`, `touch_support`.

2. **Валидация**
   - все поля обязательны, кроме `hardware_concurrency` и `device_memory`;
   - `event_slug` отсутствует/null/пустой/пробелы → `null` (прямой заход);
   - slug передан, но Event не найден → `400` с `errors.event_slug = "Event not found"`;
   - неизвестные поля в `fingerprint_data` не ломают запрос и сохраняются в `raw_data`.

3. **Хеш**
   - только 6 полей, в порядке: `platform`, `screen_width`, `screen_height`, `device_pixel_ratio`, `hardware_concurrency`, `device_memory`;
   - `null` → строка `"null"`;
   - `user_agent`, `language`, `timezone`, `touch_support` в хеш не входят;
   - `double` — через `Double.toString`;
   - **важно**: типы DTO должны сохранять формат чисел. `Integer 1920` → `"1920"`, `Double 1920.0` → `"1920.0"` — это разные хеши. Зафиксируйте типы и покройте тестом.

4. **Сохранение**
   - `raw_data` — JSON-строка исходного `fingerprint_data` (включая неизвестные поля);
   - `Visit.event` — найденный Event или `null`;
   - `Visit.fingerprintHash` — результат `FingerprintHasher.calculateHash(...)`;
   - ответ `201`:
     ```json
     { "status": "ok", "visit_id": 42, "fingerprint_hash": "a1b2c3..." }
     ```

5. **Тесты**
   - прямой визит (`event = null`);
   - визит с мероприятием;
   - неизвестный `event_slug` → 400;
   - `hardware_concurrency = null`, `device_memory = null`;
   - детерминированность и эталонное значение хеша;
   - `raw_data` содержит все 10 полей и не теряет неизвестные;
   - контрольный пример: 4 визита, 3 с Event, 1 прямой, хеши внутри пар совпадают.

### Нюансы

- Идемпотентности нет: повторный POST создаст новый визит. На фронте от двойного вызова в StrictMode защищаются дедупликацией.
- `FingerprintHasher` принимает `Number`, но внутри использует `String.valueOf`. Проверьте, какие типы реально приходят из Jackson.
- `raw_data` должен быть именно объектом в ответе, но строкой в БД; не отдавайте строку наружу.

## 9. Тесты и CI

### Сейчас

- Один тест: [`DemoApplicationTests.java`](apps/server/src/test/java/com/fingerprint/demo/DemoApplicationTests.java) — `contextLoads()`.
- Использует боевой `application.yaml` и пишет в `apps/server/data/app.db`.
- Отдельного test-профиля нет.
- В [`.github/workflows/backend.yml`](.github/workflows/backend.yml) шаги `mvn spotless:check` и `mvn -B package` закомментированы. CI backend не проверяет сборку и тесты.

### Что сделать

- Добавить `src/test/resources/application-test.yaml`:
  - отдельный SQLite-файл в `target/` (например, `jdbc:sqlite:target/test.db?busy_timeout=5000`);
  - `ddl-auto: create-drop`;
  - при необходимости `show-sql: false`.
- Использовать `@ActiveProfiles("test")` в тестах.
- Добавить MockMvc-тесты на события, QR, визиты и формат ошибок.
- Раскомментировать сборку/тесты в `backend.yml`.

## 10. Риски и технический долг

| Приоритет | Риск | Что делать |
|---|---|---|
| P0 | Нет `POST /api/visits/` | Реализовать по контракту — ядро продукта |
| P0 | Backend CI не собирает и не тестирует | Включить `mvn -B test` |
| P0 | Тесты пишут в `data/app.db` | Test-профиль с отдельной БД |
| P0 | Vite proxy смотрит на `localhost:8000` ([vite.config.ts](apps/client/vite.config.ts)) | Согласовать с фронтом: target `http://localhost:8080` |
| P1 | `created_at` конвертируется через системную TZ | Хранить `Instant`/UTC или зафиксировать TZ |
| P1 | Нет CORS | Для Vite proxy не нужен; для прямых запросов — добавить |
| P1 | Нет авторизации на админ-эндпоинтах | Для хакатона ок; перед продом — защита |
| P1 | Нет миграций, `ddl-auto: update` | Flyway/Liquibase перед продом |
| P1 | Нет индексов на `visits(event_id)`, `visits(created_at)`, `fingerprint_hash` | Добавить индексы/миграцию |
| P2 | `raw_data` при невалидном JSON молча становится `{}` | Логировать и решить: 500 или маркер повреждения |
| P2 | Нет пагинации/фильтров в `GET /api/visits/` | При росте данных — query-параметры, сначала контракт |
| P2 | Нет rate limiting на публичном POST визита | Защита от спама перед продом |
| P2 | `slug` не валидируется по формату | Зафиксировать pattern или разрешить Unicode явно |
| P2 | Нет `GET /api/events/{slug}/` | Страница Event не может показать имя, только slug |
| P2 | QR генерируется на каждый запрос | Кэширование/ETag позже |

## 11. План развития

### P0 — до демо

1. `POST /api/visits/` + DTO + валидация + `FingerprintHasher`.
2. Тесты на визиты, события, QR и ошибки.
3. Включить backend CI.
4. Изолировать тестовую БД.
5. Согласовать с фронтом Vite proxy `8080` и прогнать контрольный пример.

### P1 — качество

6. Интеграционные тесты через MockMvc.
7. Валидация через Bean Validation (или осознанно оставить ручную).
8. UTC/timezone-стратегия, `open-in-view: false`, профили `dev`/`test`.
9. CORS и `PUBLIC_BASE_URL` для телефона.
10. Индексы и миграции.

### P2 — продукт и эксплуатация

11. Пагинация/фильтры админки — сначала изменение контракта.
12. Авторизация админки, rate limiting публичного POST.
13. UA-парсинг (`ua-parser`) — только если нужно; сейчас `raw_data.user_agent` хранится строкой.
14. Кэширование QR, наблюдаемость, structured logging.

## 12. Запуск и проверка

```bash
cd apps/server
mkdir -p data
./mvnw spring-boot:run
```

Windows:

```powershell
cd apps/server
mkdir data
.\mvnw.cmd spring-boot:run
```

- Backend: `http://localhost:8080`.
- БД: `apps/server/data/app.db` (удалить файл — сбросить данные).
- Для QR с телефона: `PUBLIC_BASE_URL=http://<LAN-IP>:5173`.
- Проверка:
  - `GET /api/events/` → `[]` или список;
  - `POST /api/events/` → 201;
  - `GET /api/events/<slug>/qr/` → PNG;
  - `GET /api/visits/` → пока пусто, пока нет POST визитов.

Тесты:

```bash
cd apps/server
./mvnw test
```

## 13. Правила работы

- Не пушить в `master`; ветки `feature/*` / `fix/*`, мерж только через PR.
- Любое изменение JSON — сначала `API_CONTRACT.md`, потом backend и frontend-типы в одном PR с меткой `contract`.
- Не добавлять `user_agent`, `language`, `timezone`, `touch_support` в SHA-256.
- `public_url` — только у Event; в Visit его не возвращать.
- Не менять формат ошибок: `{"status":"error","errors":{...}}`.
- Перед PR — `./mvnw test`; после включения CI — зелёный backend workflow.

## 14. Acceptance для backend MVP

- `POST /api/visits/` создаёт прямой визит и визит с мероприятием.
- Неизвестный `event_slug` → 400, не 500.
- Хеш считается только по 6 полям и совпадает для одинаковых устройств.
- `GET /api/visits/` отдаёт `event_slug`/`event_name` (`null` для прямого), `raw_data` объектом, без `public_url`.
- `GET /api/events/` отдаёт `public_url`.
- QR открывается как PNG и ведёт на `/event/<slug>?source=qr`.
- Контрольный пример воспроизводится на чистой БД: 4 визита, 3 с Event, 1 прямой, хеши внутри пар совпадают.

## 15. Открытые вопросы

- Формат `slug`: разрешать только `[a-z0-9-]+` или любую непустую строку? Сейчас ограничений нет.
- Нужен ли распарсенный User-Agent в `raw_data`? Если да — добавить `ua-parser` и зафиксировать поля в контракте.
- Нужна ли авторизация админки до демо?
- Нужен ли `GET /api/events/{slug}/` для страницы мероприятия?
- Нужна ли пагинация визитов уже сейчас или достаточно полного списка?
- Нужна ли идемпотентность `POST /api/visits/` (сейчас повторный запрос создаёт новый визит)?

## Незакрытые вопросы из аудита: 

- Мы решили, что public_url не должен быть в Visit. Если код все еще возвращает его в GET /api/visits/, удалите его оттуда (это баг).