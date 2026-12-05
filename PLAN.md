### 🌿 Рекомендуемая структура веток

1. **`main` (или `master`)** — **Священная ветка.**
    - Здесь всегда лежит **рабочий, стабильный код**, который можно запустить и показать. Если в `main` что-то сломано, вы теряете время на восстановление.
    - **Правило:** Прямые пуши в `main` **запрещены**. Только через Pull Request (PR) после успешного прохождения CI и код-ревью.
        
2. **`feature/*`** — **Рабочие ветки.**
    - Создаются под каждую конкретную задачу (из вашего Kanban).
    - Название должно быть понятным: `feature/auth-login`, `feature/ticket-api`, `feature/ui-header`.
    - Живут недолго (1–2 дня). После завершения — сливаются в `main` и удаляются.
        
3. **`fix/*` (опционально)** — **Ветки для багов.**

---
### 📜 Как это работает на практике (Правила)

1. **Взяли задачу** (карточку из GitHub Projects) → создали ветку от `main` (`git checkout -b feature/my-task`).
    
2. **Пишете код** → коммитите (pre-commit хуки автоматически форматируют код).
    
3. **Закончили** → пушите ветку на GitHub (`git push origin feature/my-task`).
    
4. **Создаёте Pull Request (PR)** из `feature/my-task` в `main`.
    - В описании PR пишете, что сделали (и прикрепляете ссылку на Issue: `Closes #5`).
        
    - GitHub Actions автоматически запускают тесты/сборку **только для этой ветки**.
        
5. **Напарник делает код-ревью** → если всё ок, нажимает «Approve».
    
6. **Вы нажимаете «Squash and Merge»** (см. ниже) → код попадает в `main`.

## 1. Общая информация
- **Название проекта:** Device Fingerprint (или `hakaton-device-fingerprint`)
    
- **Цель:** Создание веб-сервиса для приёмной комиссии УрГУПС, который собирает «цифровые слепки» (fingerprints) устройств посетителей при заходе на сайт или сканировании QR-кода мероприятий.
    
- **Формат сдачи:** Хакатон (5 дней). Публичный репозиторий на GitVerse, README, видео-демо (3-5 мин), презентация (5-7 слайдов).
    
- **Ключевая особенность:** Работа должна быть воспроизводима локально (на ноутбуке проверяющего). Демонстрация контрольного примера обязательна.


---
## 2. Архитектура и Стек
Проект — **монорепозиторий**: фронтенд и бэкенд разделены.
- **Backend:** Java 25, Spring Boot 4.2.0, Spring Data JPA (Hibernate), SQLite (через `sqlite-jdbc` + `hibernate-community-dialects`), Maven, `zxing` (генерация QR), `ua-parser` (парсинг User-Agent), Lombok.
    
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS v4, Biome.
    
- **Инструменты:** pnpm (workspace), Husky + lint-staged (клиент), Spotless (сервер), GitHub → GitVerse (сдача), GitHub Actions → GitVerse CI.


___
### Структура репозитория

```
hakaton-device-fingerprint/
├── .agents/skills/              # Общие скиллы (custom-skills)
├── .github/workflows/
│   ├── backend.yml              # CI для Java
│   └── frontend.yml             # CI для React
├── .husky/pre-commit            # Husky → lint-staged (client) + Spotless (server)
├── apps/
│   ├── client/                  # React + TS + Vite + Tailwind
│   │   ├── src/
│   │   │   ├── components/
│   │   │   ├── pages/           # Landing, Event, AdminView
│   │   │   ├── hooks/           # useFingerprint
│   │   │   ├── lib/             # API-клиент
│   │   │   └── types/           # fingerprint.type.ts
│   │   ├── biome.json
│   │   ├── package.json
│   │   └── vite.config.ts
│   └── server/                  # Java Spring Boot
│       ├── src/
│       │   ├── main/
│       │   │   ├── java/com/fingerprint/demo/  # ← исправлено
│       │   │   │   ├── TrackerApplication.java
│       │   │   │   ├── config/              # SQLite, CORS
│       │   │   │   ├── common/
│       │   │   │   │   ├── exception/       # GlobalExceptionHandler
│       │   │   │   │   └── util/            # FingerprintHasher
│       │   │   │   ├── event/               # домен «Мероприятие»
│       │   │   │   │   ├── Event.java
│       │   │   │   │   ├── EventRepository.java
│       │   │   │   │   ├── EventService.java
│       │   │   │   │   └── EventController.java
│       │   │   │   └── visit/               # домен «Визит»
│       │   │   │       ├── Visit.java
│       │   │   │       ├── VisitDto.java
│       │   │   │       ├── VisitRepository.java
│       │   │   │       ├── VisitService.java
│       │   │   │       └── VisitController.java
│       │   │   └── resources/
│       │   │       └── application.properties   # (или .yaml — выберите одно)
│       │   └── test/                          # H2 in-memory
│       ├── pom.xml
│       └── mvnw
├── pnpm-workspace.yaml
├── package.json                 # корневой (husky, lint-staged)
├── .gitattributes
├── AGENTS.md
├── .env.example                 # ←  (пример переменных окружения)
├── .pre-commit-config.yaml      # (опционально) Spotless для Java
├── CONTRIBUTING.md
├── API_CONTRACT.md
└── README.md
```

___
## 3. Модели данных (JPA Entities)
### 3.1. Event (Мероприятие)
- `id` — `Long`, `@Id @GeneratedValue`
- `name` — `String`
- `slug` — `String`, `unique`
- `createdAt` — `LocalDateTime`, `@CreationTimestamp` (или `@PrePersist`)

### 3.2. Visit (Посещение)
- `id` — `Long`, `@Id @GeneratedValue`
- `event` — `@ManyToOne(fetch = LAZY)`, nullable (прямой заход)
- `fingerprintHash` — `String` (SHA-256, hex)
- `rawData` — `String` (храним JSON как текст; на MVP проще, чем `@JdbcTypeCode(JSON)`, который капризничает с SQLite)
- `createdAt` — `LocalDateTime`, `@CreationTimestamp`


> **Важно:** для `rawData` на MVP используем `String`. JSON-сериализация — через Jackson вручную в сервисе. Это снимает риск проблем с диалектом SQLite.

---
## 4. API Контракты (Интеграция Frontend ↔ Backend)
### 4.1. Сбор слепка (POST `/api/visits/`)
Фронтенд собирает данные и отправляет на бэкенд.
**Тело запроса (JSON):**
```json
{
  "event_slug": "den-otkrytyh-dverej", 
  "fingerprint_data": {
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
  }
}
```
_Примечание:_ Если `event_slug` пустой или отсутствует — это прямой заход (`event = null`).

**Ответ сервера (201 Created):**
```json
{"status": "ok", "visit_id": 42, "fingerprint_hash": "a1b2c3..."}
```
**Формат ошибок:**
```json
{ "status": "error", "errors": { "<field>": "<message>" } }
```
### 4.2. Генерация QR-кода (GET `/api/events/<slug>/qr/`)
Возвращает PNG или SVG изображение с QR-кодом, ведущим на `http://<host>/event/<slug>?source=qr`.

---
## 5. Логика сбора слепка (Frontend)
Скрипт `useFingerprint.ts` собирает следующие данные (если параметр недоступен, ставится `null`):

1. **Устройство и ОС:** Парсинг `navigator.userAgent` и `navigator.platform`.
2. **Экран:** `window.screen.width`, `window.screen.height`, `window.devicePixelRatio`.
3. **Оборудование:** `navigator.hardwareConcurrency` (ядра), `navigator.deviceMemory` (ГБ).
4. **Среда:** `navigator.language`, `Intl.DateTimeFormat().resolvedOptions().timeZone`, `navigator.maxTouchPoints > 0`.

**Хеширование: (на бэкенде, SHA-256):** 
В хеш входят **только** 6 полей, в этом порядке, разделитель `\n`:  
`platform`, `screen_width`, `screen_height`, `device_pixel_ratio`, `hardware_concurrency`, `device_memory`.

- `null` сериализуется строкой `"null"` (детерминированно).
- `user_agent`, `language`, `timezone`, `touch_support` **в хеш не входят** — иначе контрольный пример с двумя браузерами на одном устройстве провалится.
- Числа — без локали; `double` — через `Double.toString` (или `repr`-эквивалент в Java — `Double.toString` даёт стабильный формат).

---
## 6. Контрольный пример (Критически важно для сдачи)
В БД должно быть **4 записи**.

1. **Телефон (Браузер А):** Сканируем QR-код «День открытых дверей» (Запись 1). Переходим по ссылке «Вебинар» (Запись 2). _Хеши внутри этих двух записей должны совпадать (параметр "при одинаковых параметрах внутри пары код слепка совпадает")._
    
2. **Компьютер (Браузер Б):** Открываем ссылку «Вебинар» (Запись 3). Затем открываем главную страницу сервиса без параметров — прямой заход (Запись 4).
    
3. **В админке Django (или через API) проверяем:** 4 записи, 3 из них привязаны к мероприятиям (Event), 1 — прямой заход (Event = null).

---
# 📜 Правила ведения проекта (CONTRIBUTING.md)
1. **Git Workflow:**
    - Ветка `main` защищена. Прямые пуши запрещены.
    - Разработка ведется в ветках `feature/*` или `fix/*`.
    - Все изменения в `main` только через Pull Request (PR) после код-ревью.
2. **Стиль кода:**
    - **Backend (Python):** Соблюдение PEP8, использование `black` и `flake8`.
    - **Frontend (TypeScript):** Строгая типизация, ESLint + Prettier.
3. **Definition of Done (DoD):**
    - Код слит в `main`.
    - CI (GitHub Actions) проходит без ошибок.
    - Функционал проверен локально.
    - Нет `console.log` или закомментированного кода.
4. **Синхронизация между агентами:**
    - Любые изменения в структуре JSON (API_CONTRACT) должны быть зафиксированы в файле `API_CONTRACT.md` до написания кода.
    - Фронтендер и бэкендер (и их ИИ-агенты) должны придерживаться этого контракта.

---
# 🗓️ План развития (Roadmap на 5 дней)
- **День 1 (Фундамент):**
    - Инициализация Spring Boot ([start.spring.io](https://start.spring.io/): Web, JPA, Lombok, H2) и React (Vite).
    - Добавление `sqlite-jdbc` + `hibernate-community-dialects`, настройка `application.properties`.
    - Сущности `Event`, `Visit`, репозитории.
    - Настройка CI (`backend.yml` для Maven, `frontend.yml` для pnpm).
    - Фиксация `API_CONTRACT.md`.
- **День 2 (Сбор данных и API):**
    - **Фронт:** `useFingerprint`, `lib/api.ts`.
    - **Бэк:** `VisitController` (POST), `FingerprintHasher`, парсинг UA (`ua-parser`), Jackson для `rawData`.
    - Интеграция: фронт шлёт данные, бэк сохраняет.
- **День 3 (Мероприятия и QR):
    - **Бэк:** `EventController` + `zxing` для QR, редирект на фронт с `event_slug`.
    - **Фронт:** обработка `event_slug` из URL при заходе.
- **День 4 (Полировка и контрольный пример):**
    - Прогон сценария из 4 записей.
    - `README.md` (запуск на телефоне через локальный IP).
    - Дашборд `AdminView` (`GET /api/visits/`).
- **День 5 (Сдача):**
    - Импорт в GitVerse, настройка `.gitverse/workflows/`.
    - Видео (3–5 мин), презентация (5–7 слайдов).

---
# 💡 Спецификация для ИИ-Агентов
`
**Роль:** Senior Fullstack-разработчик и архитектор. Помогаешь в разработке проекта «Device Fingerprint» по этому Design Document.

**Правила:**
1. Не меняй архитектуру без явного согласования.
2. Следуй `API_CONTRACT.md`.
3. React-код — TypeScript, функциональные компоненты, Tailwind.
4. Java-код — Spring Boot 3, Spring Data JPA, Lombok, Spotless (Google Java Format).
5. SQLite-диалект — `org.hibernate.community.dialect.SQLiteDialect`; `rawData` — `String` с ручной Jackson-сериализацией.
6. Задавай уточняющие вопросы, не пиши код «наугад».