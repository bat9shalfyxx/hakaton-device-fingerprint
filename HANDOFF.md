# HANDOFF.md — Device Fingerprint

Дата: 2026-12-07  
Текущий этап: **Этапы 0–7 выполнены (рабочая ветка `feature/client-stage-7`), следующий — Этап 8.**  
Проект: монорепозиторий Device Fingerprint (React + Vite + TypeScript + Tailwind / Spring Boot + SQLite).  
Старый путь: `C:\Users\shoki\OneDrive\Рабочий стол\pet-projects\device-fingerprint`  
Новый путь: `C:\projects\device-fingerprint` — переезд выполнен, проект работает здесь.

Этот файл — точка входа для новой сессии. Перед любыми действиями прочитать:

- `AGENTS.md` — правила проекта и UI Guidelines.
- `API_CONTRACT.md` — единственный источник истины по JSON.
- `BACKEND_HANDOFF.md` — состояние backend, эндпоинты, ограничения.
- `CONTRIBUTING.md` — ветки, коммиты, PR.

## 1. Текущий статус

- Этап 0 «Подготовка проекта» выполнен: PR [#17](https://github.com/bat9shalfyxx/hakaton-device-fingerprint/pull/17) (squash-мерж `c60e32d`) в `master`.
- Backend продвинулся вперёд: PR #19 (`f9872cc`) и PR #21 (`63e24a6`) добавили `POST /api/visits/`, обработку ошибок и тесты.
- `origin/master` = `1495f5f` (мержи PR #23 и #25); локальный `master` ему равен.
- Ветка `feature/client-pages` больше не нужна: её код вошёл в `master` через squash `c60e32d`, а docs-коммит `398b216` перенесён в новую ветку.
- Текущая рабочая ветка: **`feature/client-stage-3`**, создана от `master` (`1495f5f`).
- `HANDOFF.md` и `PLAN.md` закоммичены в ветках этапов; незакоммиченных правок кода нет.
- Этапы 1–7 выполнены: роутер, layout'ы, типы, API-клиент, отправка слепка с Landing и Event, дашборд, QR-панель, скелетоны и a11y (см. разделы 3 и 6).

Перед началом любой новой работы:

1. `git fetch origin`.
2. `git checkout master && git pull --ff-only origin master`.
3. Убедиться, что `master` не отстаёт от `origin/master` (`63e24a6` или новее).
4. Только после этого создавать ветку `feature/*`.

## 2. Что сделано в Этапе 0

### Зависимости

Установлены в `apps/client`:

| Пакет | Версия в `package.json` |
|---|---|
| `react` | `^19.3.1` |
| `react-dom` | `^19.3.1` |
| `react-router-dom` | `^7.18.7` |
| `lucide-react` | `^1.88.0` |
| `tailwindcss` | `^4.3.5` |
| `@tailwindcss/vite` | `^4.3.5` |
| `vite` | `^8.4.0` (установлен 8.4.1) |
| `typescript` | `~6.0.3` |
| `@biomejs/biome` | `2.6.10` |

`react-router-dom` и `lucide-react` установлены, но в коде ещё не используются.

Окружение на машине проверки:

- Node.js `24.15.0`;
- pnpm `10.33.4`;
- Vite `8.4.1`;
- Java для backend: JDK 25.

### Настроенные конфиги

- `apps/client/vite.config.ts`:
  - подключён `@tailwindcss/vite`;
  - `plugins: [react(), tailwindcss()]`;
  - Vite dev server на порту `5173`;
  - proxy `/api` → `http://localhost:8080` (было `8000`, это был старый Django-конфиг).
- `apps/client/src/index.css`:
  - единственный импорт `@import "tailwindcss";`;
  - отдельного `tailwind.config.js` нет — Tailwind v4 CSS-first.
- `apps/client/src/main.tsx`:
  - импортирует `index.css`;
  - рендерит `App` в `StrictMode`;
  - есть проверка наличия `#root` вместо non-null assertion.
- `apps/client/index.html`:
  - `lang="ru"`;
  - title `Device Fingerprint`.
- `apps/client/biome.json`:
  - Biome игнорирует `dist`, `coverage`, `.vite`, `.vite-temp`;
  - без этого `pnpm lint` после `pnpm build` сканировал минифицированный `dist` и падал.
- `AGENTS.md`:
  - добавлены UI Guidelines (минимализм, синий primary, `rounded-lg`, `shadow-sm`, `p-6`, `max-w-7xl`, mobile-first, `lucide-react`, таблицы с `overflow-x-auto`).

### Проверки Этапа 0

Все проверки выполнялись в старом пути:

- `pnpm dev` — Vite стартует, `http://localhost:5173/` отвечает `200`.
- `pnpm build` — успешно, Tailwind-классы попадают в CSS.
- `pnpm lint` — без ошибок, 12 файлов.
- Proxy `/api` при выключенном backend отвечает `502`, то есть запрос уходит на `8080`.

## 3. Текущая архитектура frontend

Каркас Этапа 1:

| Файл | Состояние |
|---|---|
| `src/main.tsx` | Точка входа: `StrictMode`, импорт CSS, root guard |
| `src/App.tsx` | `BrowserRouter` + декларативные `Routes`, вложенные layout-маршруты |
| `src/layouts/PublicLayout.tsx` | Шапка с логотипом, `main` с `Outlet`, футер; ссылки на админку нет |
| `src/layouts/AdminLayout.tsx` | Заголовок «Админ-панель», навигация «Визиты», ссылка «На сайт» |
| `src/pages/LandingPage.tsx` | `/` — описание сервиса и три карточки возможностей |
| `src/pages/EventPage.tsx` | `/event/:slug` — показывает `slug` из URL, данных ещё нет |
| `src/pages/AdminPage.tsx` | `/admin` — пустое состояние будущей таблицы |
| `src/pages/NotFoundPage.tsx` | `*` — 404 со ссылкой на главную |
| `src/index.css` | `@import "tailwindcss";` |
| `src/types/fingerprint.type.ts` | `FingerprintData`, `VisitPayload`, `VisitResponse` — зеркало раздела 2 контракта |

Маршруты:

| URL | Layout | Страница |
|---|---|---|
| `/` | `PublicLayout` | `LandingPage` |
| `/event/:slug` | `PublicLayout` | `EventPage` |
| `/admin` | `AdminLayout` | `AdminPage` |
| любой другой | `PublicLayout` | `NotFoundPage` |

Данные и API (Этап 2):

| Файл | Состояние |
|---|---|
| `src/types/event.type.ts` | `EventDto`, `CreateEventRequest` — разделы 4.2/4.3 |
| `src/types/visit.type.ts` | `VisitDto`, `VisitRawData` — раздел 4.1 |
| `src/types/api.type.ts` | `ApiErrors`, `ApiErrorBody` — общий формат ошибок, раздел 7 |
| `src/lib/api.ts` | `apiUrl`, `ApiError`, `getEvents`, `createEvent`, `deleteEvent`, `getVisits`, `createVisit` |
| `src/lib/fingerprint.ts` | `collectFingerprintData()` — 10 полей, без хеша, `null` вместо `undefined` |
| `src/hooks/useFingerprint.ts` | `useFingerprint()` — сбор при монтировании |
| `src/lib/format.ts` | `formatDateTime`, `formatHash` |
| `src/lib/qr.ts` | `getEventQrUrl(slug)` — URL PNG для QR |

Админка (Этап 3):

| Файл | Состояние |
|---|---|
| `src/hooks/useVisits.ts` | `useVisits()` — визиты: независимый статус, refresh через тик, старые данные не стираются |
| `src/hooks/useEvents.ts` | `useEvents()` — мероприятия для фильтра, те же правила |
| `src/components/admin/StatsCards.tsx` | 4 карточки: всего, уникальных устройств, с мероприятий, прямых заходов |
| `src/components/admin/VisitsToolbar.tsx` | Поиск, фильтр по мероприятию, кнопка «Обновить», счётчик «Показано X из Y» |
| `src/components/admin/VisitsTable.tsx` | Таблица (`overflow-x-auto`) на desktop, карточки на mobile |
| `src/components/admin/VisitRow.tsx` | Строка таблицы с кнопкой раскрытия деталей |
| `src/components/admin/VisitDetails.tsx` | Раскрывающиеся детали: 10 полей, полный хеш, дата |
| `src/pages/AdminPage.tsx` | Сборка дашборда: хуки, фильтрация и поиск на клиенте |

QR-панель (Этап 4):

| Файл | Состояние |
|---|---|
| `src/components/admin/QrSection.tsx` | Блок QR: выбор мероприятия, создание («Добавить») и удаление (корзина + `window.confirm`), состояние QR, заглушки |
| `src/components/admin/CreateEventModal.tsx` | Модалка создания: `name` + `slug`, ошибки 400 под полями («Этот слаг уже занят»), Esc/оверлей закрывают |
| `src/components/admin/EventPicker.tsx` | `<select>` с названием и slug мероприятия |
| `src/components/admin/QrImage.tsx` | `<img src=getEventQrUrl(slug)>`, статусы loading/loaded/error, «QR недоступен» при 404 |
| `src/components/admin/QrActions.tsx` | «Скачать PNG» (`download`) и «Открыть в новой вкладке» (`target=_blank`), показ `public_url` |

Landing и отправка слепка (Этап 5):

| Файл | Состояние |
|---|---|
| `src/hooks/useSendVisit.ts` | `useSendVisit(fingerprint, eventSlug?)`: статусы idle/sending/success/error, дедупликация в StrictMode, retry только для сети и 5xx, `eventNotFound` для терминальной ошибки |
| `src/components/landing/FingerprintReport.tsx` | Показывает 10 собранных полей |
| `src/components/landing/SendStatus.tsx` | Индикатор idle/sending/success/error, кнопка «Повторить» только для retryable-ошибок |
| `src/components/landing/VisitResultCard.tsx` | `visit_id` и короткий хеш после успешной отправки |
| `src/pages/LandingPage.tsx` | Сборка: `useFingerprint` + `useSendVisit`, отправка на монтировании |

Event и переход по QR (Этап 6):

| Файл | Состояние |
|---|---|
| `src/pages/EventPage.tsx` | `slug` из `useParams`, `source` из `useSearchParams`, бейдж «Переход по QR-коду», экран «Мероприятие не найдено» без retry |
| `src/hooks/useSendVisit.ts` | второй аргумент `eventSlug`: `event_slug` попадает в тело POST только при непустом slug |

Полировка (Этап 7):

| Файл | Состояние |
|---|---|
| `src/components/ui/Skeleton.tsx` | Базовый плейсхолдер загрузки |
| `src/components/admin/VisitsTableSkeleton.tsx` | Скелетон таблицы: строки на desktop, карточки на mobile |
| `src/components/landing/FingerprintReportSkeleton.tsx` | Скелетон отчёта, пока не собраны браузерные данные |
| `src/components/admin/CopyHashButton.tsx` | Копирование хеша через `navigator.clipboard`, «Скопировано!» на 2 секунды |
| `src/components/admin/StatsCards.tsx` | Скелетоны значений вместо «—» |
| `src/components/admin/VisitsTable.tsx` | Разные пустые состояния + «Сбросить фильтры» |
| `src/components/landing/SendStatus.tsx` | `aria-live="polite"` вокруг статуса |

Чего ещё нет:

- `src/components/` — общих UI-компонентов и fingerprint/event-виджетов (пока только `ui/`, `admin/`, `landing/`);
- интеграционной проверки с телефона и контрольного примера (Этап 8).

## 4. Backend: что важно для frontend

Подробности — в `BACKEND_HANDOFF.md`. Кратко:

| Метод | Путь | Статус |
|---|---|---|
| `GET` | `/api/events/` | Готово: список мероприятий с `public_url` |
| `POST` | `/api/events/` | Готово: создание мероприятия, 201/400 |
| `DELETE` | `/api/events/{id}` | Готово: удаление мероприятия, 204; визиты остаются с `event_slug = null` |
| `GET` | `/api/events/{slug}/qr/` | Готово: PNG с QR |
| `GET` | `/api/visits/` | Готово: список визитов для админки |
| `POST` | `/api/visits/` | Готово: создание визита, 201/400, тесты |

Следствия:

- Весь backend-контракт реализован: Admin, Landing и Event можно проходить end-to-end.
- В контракте появился раздел 7 «Общие ошибки (любой эндпоинт)» — читать `API_CONTRACT.md` перед Этапом 2.
- `public_url` есть только у Event. В Visit его нет и добавлять не нужно.
- В Visit есть плоские `event_slug` и `event_name`; для прямого захода они `null`.
- Формат ошибок: `{"status":"error","errors":{...}}`.
- Хеш считается только на backend, только по 6 полям: `platform`, `screen_width`, `screen_height`, `device_pixel_ratio`, `hardware_concurrency`, `device_memory`.
- `user_agent`, `language`, `timezone`, `touch_support` в хеш не входят.
- Backend работает на `8080`; Vite proxy уже настроен на него.
- Для QR с телефона backend должен получить `PUBLIC_BASE_URL=http://<LAN-IP>:5173`.

## 5. План этапов

| Этап | Статус |
|---|---|
| 0. Подготовка проекта | Завершён |
| 1. Роутинг, layouts, страницы-заглушки | Завершён (ветка `feature/client-stage-1`) |
| 2. Типы, API-клиент, сбор слепка | Завершён (ветка `feature/client-stage-2`) |
| 3. Admin: данные, статистика, фильтры, таблица | Завершён (ветка `feature/client-stage-3`) |
| 4. Admin: QR-панель | Завершён (ветка `feature/client-stage-4`) |
| 5. Landing: сбор и отправка слепка | Завершён (ветка `feature/client-stage-5`) |
| 6. Event: переход по QR | Завершён (ветка `feature/client-stage-6`) |
| 7. Полировка: состояния, responsive, a11y, StrictMode | Завершён (ветка `feature/client-stage-7`) |
| 8. Интеграция: proxy, телефон, контрольный пример | **Следующий** |
| 9. Финализация: lint/build, PR, документация | Ожидает |

Backend полностью готов, поэтому дальше: Admin (Этапы 3–4), затем Landing/Event (5–6).

## 6. Этапы 1–7 выполнены. Следующий — Этап 8

Этап 1 (ветка `feature/client-stage-1`):

1. `src/layouts/PublicLayout.tsx` и `src/layouts/AdminLayout.tsx` — каждый обёртывает свои маршруты через `<Outlet />`, дублирования нет.
2. Страницы-заглушки `LandingPage`, `EventPage`, `AdminPage`, `NotFoundPage`.
3. `BrowserRouter` + декларативные `Routes` в `App.tsx` (без data-router/loaders).
4. Публичный layout не содержит ссылки на админку; админ-layout ссылается на сайт.
5. Оформление по UI Guidelines, иконки `lucide-react`, mobile-first.

Проверки Этапа 1:

- `pnpm lint` — без ошибок;
- `pnpm build` — успешно (`tsc -b && vite build`);
- прямые URL `/`, `/event/test`, `/admin`, `/admin/unknown`, `/unknown-route` отдают оболочку приложения (200, history fallback работает);
- все модули `src/**` трансформируются Vite без ошибок;
- данных нет, `fetch` отсутствует.

Ограничение: визуальную проверку в браузере делает человек — headless-браузера в окружении нет.

Этап 2 выполнен:

- `event.type.ts`, `visit.type.ts`, `api.type.ts` — типы под разделы 4.2/4.3, 4.1 и 7 контракта;
- `lib/api.ts` — нативный `fetch`, `ApiError`, `apiUrl`;
- `lib/fingerprint.ts` — `collectFingerprintData()`, 10 полей, `null` вместо `undefined` (иначе `JSON.stringify` теряет ключ);
- `hooks/useFingerprint.ts` — сбор при монтировании;
- `lib/format.ts` — `formatDateTime`, `formatHash`;
- `lib/qr.ts` — `getEventQrUrl(slug)`;
- хеш по-прежнему считается только на backend.

Этап 3 выполнен:

- `useVisits` и `useEvents` — независимые статусы, refresh через тик, старые данные сохраняются при обновлении;
- `StatsCards` — 4 карточки, считаются на клиенте по загруженным визитам;
- `VisitsToolbar` — поиск, фильтр «все / прямые заходы / мероприятие», обновление, счётчик;
- `VisitsTable` + `VisitRow` + `VisitDetails` — таблица с `overflow-x-auto` на desktop и карточки на mobile;
- фильтрация только на клиенте (`useState` + `Array.filter`);
- если мероприятия не загрузились, варианты фильтра берутся из `event_slug`/`event_name` визитов;
- `getApiErrorMessage()` в `lib/api.ts` — общий разбор ошибок для хуков.

Этап 4 выполнен:

- `QrSection` — выбор мероприятия по умолчанию первый slug, заглушки «загружаем» и «мероприятий нет», ошибка загрузки с повтором;
- `QrImage` — серверный PNG, статусы loading/loaded/error, «QR недоступен» на 404; статус выводится из пары «src + результат загрузки», без эффекта-сброса;
- `QrActions` — скачивание PNG через `download` и открытие в новой вкладке; действия заблокированы, пока QR не загружен;
- `public_url` берётся из объекта Event, вручную через `window.location` ссылки не собираются;
- клиентских генераторов QR нет.

Этап 5 выполнен:

- `useSendVisit` — один POST на монтирование: промис запроса хранится в `useRef`, который переживает StrictMode-перемонтирование;
- retry: одна автоматическая попытка для `status = 0` (сеть) и `>= 500`; 4xx не повторяются, кнопка «Повторить» показывается только для retryable;
- `event_slug` не передаётся — Landing это прямой заход;
- хеш не считается на клиенте, `visit_id` и `fingerprint_hash` приходят из ответа.

Живая проверка 2026-12-07 (backend на 8080 + `pnpm dev` + headless Edge):

- страница `/` открылась, POST `/api/visits/` вернул 201, на экране «Визит создан #4» с коротким хешем и блоком «Что мы видим о вас»;
- в базе `raw_data` содержит все 10 полей, `event_slug` и `event_name` = `null`;
- каждый заход создаёт ровно один визит (в базе +1 за загрузку), хеш одинаковый для одного устройства: `e042422d1ea72c1a…`.

Этап 6 выполнен:

- `slug` из `useParams`, `source` из `useSearchParams`; `?source=qr` — только бейдж, в тело POST не попадает;
- пустой или пробельный slug — экран «Мероприятие не найдено», POST не отправляется вовсе;
- 400 с ошибкой поля `event_slug` и 404 — терминальная ошибка, экран «Мероприятие не найдено» без кнопки «Повторить»;
- сеть и 5xx — обычный retry через `SendStatus`;
- `useSendVisit(fingerprint, eventSlug)` добавляет `event_slug` только при непустом slug.

Живая проверка 2026-12-07 (backend 8080 + `pnpm dev` + headless Edge):

- `/event/den-otkrytyh-dverej?source=qr` → +1 визит (id 12) с `event_slug = den-otkrytyh-dverej`; на экране бейдж «Переход по QR-коду» и «Визит создан #12»;
- `/event/nesushchestvuyushchiy-slug` → экран «Мероприятие не найдено», число визитов не изменилось (+0), кнопки «Повторить» нет;
- в сохранённых данных нет `source`/`qr`: `raw_data` — те же 10 полей, `event_slug` только на верхнем уровне.

Этап 7 выполнен:

- скелетоны: карточки статистики, таблица визитов (desktop/mobile), отчёт на Landing;
- пустые состояния: «Пока нет ни одного визита» и «Ничего не найдено» + кнопка «Сбросить фильтры»;
- копирование хеша: `CopyHashButton` в `VisitRow` и в мобильной карточке, фидбек «Скопировано!» 2 секунды, обработка отказа буфера;
- a11y: `aria-live="polite"` в `SendStatus`, `aria-busy` на скелетонах, `label`+`htmlFor` в `VisitsToolbar`, видимый фокус у всех интерактивных элементов;
- адаптивность: на 375px `scrollWidth` = 375 (переполнения нет), админка показывает карточки;
- чистка: `console.*`, `any`, `@ts-ignore` отсутствуют.

Живая проверка 2026-12-07 (backend 8080 + `pnpm dev` + CDP):

- 375px, `/admin` и `/`: `scrollWidth` = 375, элементов шире вьюпорта нет;
- клик по «Копировать»: метка меняется на «Скопировано!», в буфере 64 символа хеша, через 2 с снова «Копировать»;
- фильтр без совпадений: «Ничего не найдено» и кнопка «Сбросить фильтры», «Показано 0 из 21»;
- перехват `GET /api/visits/`: 55 скелетон-блоков, 2 блока `aria-busy`, `sr-only` «Загружаем визиты…».

Этап 8 — следующий:

- интеграционная проверка: `PUBLIC_BASE_URL` с LAN-IP, Vite `--host`, телефон;
- контрольный пример: 4 визита, 3 с мероприятием и 1 прямой, совпадение хешей внутри пары;
- проверка QR с телефона и скачивания PNG.

## 7. Переезд из OneDrive в `C:\projects\device-fingerprint` — выполнен

Перед переносом закрыть dev-серверы и backend.

Что переносить:

- весь git-репозиторий, включая `.git`;
- исходники, `AGENTS.md`, `API_CONTRACT.md`, `BACKEND_HANDOFF.md`, `HANDOFF.md`, `pnpm-lock.yaml`, `.github`, `.husky`, `.agents`.

Что не переносить (создать заново):

- `node_modules`;
- `.pnpm-store`;
- `apps/client/dist`;
- `apps/server/target`;
- SQLite-файлы `apps/server/data/*.db` (в git их нет; папка с `.gitkeep` — в git, её сохранить);
- временные файлы и кеши.

После переноса в `C:\projects\device-fingerprint` (сделано 2026-12-07):

1. Проверены `git status`, `git remote -v`, `git branch -vv`; remote — GitHub `bat9shalfyxx/hakaton-device-fingerprint`.
2. Выполнены `git fetch origin` и `git pull --ff-only origin master`; локальный `master` = `63e24a6` = `origin/master`.
3. `node_modules` и `.pnpm-store` уже присутствуют в новом каталоге (`pnpm.cmd -v` → `10.33.4`); переустановка не потребовалась.
4. Проверки `dev` / `build` / `lint` выполняются в рамках Этапа 1 (раздел 6).
5. Главная проблема переезда — права Windows на папку проекта и `.git`; см. раздел 8.

Причина: в OneDrive были проблемы с кешем pnpm и абсолютными путями; в новом каталоге нужно получить чистое окружение. Не копировать `node_modules` и `.pnpm-store` — это может привести к несовпадению store и битым symlink'ам.

## 8. Важные нюансы и обойдённые проблемы

### Песочница workspace-write не даёт писать в подпапки проекта (2026-12-07)

Наблюдалось в сессии с политикой `workspace-write`:

- `biome check --write .` и `pnpm lint:fix` — `fs/io INTERNAL: Отказано в доступе (os error 5)` на каждом файле;
- `pnpm build` — `TS5033 ... EPERM: operation not permitted, mkdir '...\apps\client\node_modules\.tmp'`;
- создание файла из `pwsh` в `apps/client/src` — отказ в доступе.

При этом корень проекта и `.git` после починки прав (раздел ниже) доступны на запись, а файловые инструменты DSH пишут в `apps/**` без ошибок.

Наблюдение: команды оболочки получают ограниченный токен и пишут только туда, где есть явная запись для пользователя (корень и `.git`); на `apps/**` таких записей нет. Проверено: `whoami /groups` показывает низкий уровень целостности и `Администраторы` в режиме deny-only.

Обход, который сработал: запускать `pnpm` / `biome` / `vite` с разрешением полного доступа (подтверждение в диалоге). Чтение (`git status`, `git log`, `pnpm lint` без `--write`) работает и в песочнице. Если это повторится — проще переключить сессию в полный доступ, чем чинить ACL по каталогам.
### Права Windows на папку проекта и `.git` (починено 2026-12-07)

В новой сессии DSH не смог выдать доступ к `C:\projects\device-fingerprint` (Win32 5 при настройке прав), а `git fetch` падал с `cannot open '.git/FETCH_HEAD': Permission denied`.

Причина: у каталога проекта и у `.git` не хватало прав на изменение прав и владельца для текущей учётной записи, поэтому ни DSH, ни git не могли писать в `.git`.

Лечение — штатный диагностический скрипт DSH (skill `diagnose-windows-sandbox-acl`), запущенный для двух путей по очереди (`-AllowRoot` = корень проекта):

- `C:\projects\device-fingerprint` — добавлен полный доступ текущему пользователю;
- `C:\projects\device-fingerprint\.git` — то же самое.

Обе правки подтверждены повторным чтением; содержимое файлов и владельцы не менялись. Резервные копии и команды отката — в `C:\projects\dsh-acl-recovery` (`acl-backup-*.json` и `.ps1` к каждому).

Если повторится: диагностировать именно тот путь, который отказывает (корень и `.git` — это две разные цели), и запускать `.ps1` через `powershell.exe -NoProfile -ExecutionPolicy Bypass -File <путь>`, потому что `pwsh` на машине отсутствует.

### pnpm и политика выполнения PowerShell

`pnpm` из PowerShell падает: `Невозможно загрузить файл ...\pnpm.ps1, так как выполнение сценариев отключено`. Рабочий вариант — `pnpm.cmd` (например, `pnpm.cmd lint`). Скрипты `.ps1` запускать через `powershell.exe -NoProfile -ExecutionPolicy Bypass -File <путь>`.
### Git for Windows / env.exe

В старой сессии `git commit` падал с ошибкой:

`env.exe: *** fatal error - couldn't create signal pipe, Win32 error 5`

Это происходило из-за хука `.husky/_` и окружения Windows/OneDrive. `--no-verify` сам по себе не помогал, потому что `core.hooksPath` указывал на `.husky/_`.

Рабочий обход:

`git -c core.hooksPath= commit --no-verify --no-gpg-sign -m "<message>"`

После этого коммиты создавались. Pre-commit hook (`pnpm lint-staged`) при этом не запускался, поэтому `pnpm lint` и `pnpm build` прогонялись вручную.

В новом каталоге сначала пробовать обычный `git commit`. Если ошибка повторится — использовать тот же обход, но не менять `core.hooksPath` навсегда и не коммитить без ручной проверки lint/build.

### pnpm store

В OneDrive `pnpm install` зависал при пересоздании локального store `.pnpm-store`. Приходилось использовать существующий глобальный store:

`C:\Users\shoki\AppData\Local\pnpm\store\v10`

и запускать установку с `--store-dir` на него. Это особенность старой машины/OneDrive, а не проекта.

В `C:\projects\device-fingerprint`:

- удалить `node_modules` и `.pnpm-store`, если они были скопированы;
- сделать чистый `pnpm install`;
- не коммитить `.pnpm-store` и `node_modules`;
- `pnpm-lock.yaml` уже в репозитории, его нужно сохранить.

Если pnpm снова скажет `ERR_PNPM_UNEXPECTED_STORE`, выбрать один store и не смешивать: либо удалить `node_modules` и поставить заново, либо последовательно использовать один и тот же `--store-dir`.

### Lockfile и git

`pnpm-lock.yaml` помечен в `.gitattributes` как `-diff`/`merge=binary`, поэтому `git diff` показывает его как бинарный файл. Это нормально, не пытаться «исправить» вручную.

### Biome и dist

`pnpm lint` изначально сканировал `dist` после `pnpm build` и падал на минифицированном JS/CSS. Исправлено `apps/client/biome.json`: `dist`, `coverage`, `.vite`, `.vite-temp` исключены. Если добавляются новые generated-папки, добавлять их в `files.includes` с `!`.

### Tailwind v4

- Отдельного `tailwind.config.js` нет.
- Подключение — только `@tailwindcss/vite` в `vite.config.ts` и `@import "tailwindcss";` в `src/index.css`.
- Не добавлять старый PostCSS-конфиг и не использовать Tailwind v3-синтаксис.

### Local master отставал (решено)

2026-12-06 локальный `master` был `93c85a7`, remote — `c60e32d`. 2026-12-07 выполнен `git pull --ff-only`: локальный `master` = `63e24a6` = `origin/master`. Ветка `feature/client-pages` смержена (squash `c60e32d`) и не используется.

### Backend `POST /api/visits/`

Реализован в PR #19 / #21 (`63e24a6`) и покрыт тестами. Блокер снят: Landing и Event можно проверять end-to-end. Форма JSON — раздел 2 `API_CONTRACT.md`, общий формат ошибок — раздел 7.

### Event name на странице Event

Отдельного `GET /api/events/{slug}/` в контракте нет. На странице Event сейчас можно показать только slug. Если нужно имя мероприятия — сначала добавить read-эндпоинт в контракт, потом в backend/frontend.

### CORS и телефон

В dev используется Vite proxy, поэтому CORS не нужен. Для проверки с телефона:

- запускать Vite с `--host`;
- на backend задать `PUBLIC_BASE_URL=http://<LAN-IP>:5173`, чтобы QR вёл на доступный адрес.

### Тесты

- Frontend: своего test-runner'а нет. Проверка — `pnpm lint`, `pnpm build`, ручные сценарии в браузере.
- Backend: `cd apps/server && ./mvnw test` — 22 теста (`EventControllerTest`, `VisitControllerTest`, `ErrorHandlingTest`, `FingerprintHasherTest`, smoke-тест контекста).
- `DELETE /api/events/{id}` покрыт тестами: 204 + отвязка визитов, 404 для неизвестного id.

## 9. Правила работы

- Не пушить напрямую в `master`; только `feature/*` и PR.
- Любое изменение JSON — сначала `API_CONTRACT.md`, затем frontend-типы, в одном PR с меткой `contract`.
- Состояние — только `useState`/`useEffect`, без Redux/Zustand/Context для данных.
- Данные — только нативный `fetch` в хуках.
- Хеш на клиенте не считать; отправлять сырые данные.
- `public_url` — только Event; в Visit не добавлять.
- Соблюдать UI Guidelines из `AGENTS.md`.
- Не коммитить `node_modules`, `.pnpm-store`, `dist`, `target`, `data`.
- Перед PR — `pnpm lint` и `pnpm build`; backend-изменения не входят в frontend PR.

## 10. Открытые вопросы

- `POST /api/visits/` готов (PR #19/#21), вопрос закрыт.
- Нужен ли `GET /api/events/{slug}/` для показа имени мероприятия на Event.
- Нужна ли авторизация админки; сейчас админ-эндпоинты публичны.
- Нужна ли пагинация `GET /api/visits/`; сейчас возвращается весь список.
- Нужен ли распарсенный User-Agent в `raw_data`; сейчас в контракте минимум 10 полей.
- Нужна ли идемпотентность `POST /api/visits/`; повторный запрос создаёт новый визит.

## 11. Быстрый чек-лист новой сессии

1. Открыть проект в `C:\projects\device-fingerprint`.
2. Прочитать `AGENTS.md`, `API_CONTRACT.md`, `HANDOFF.md`, `CONTRIBUTING.md`.
3. `git fetch origin`; локальный `master` должен быть `63e24a6` или новее.
4. Создать ветку `feature/*` от свежего `master`.
5. `pnpm install` — только если `node_modules` отсутствует или pnpm ругается на store.
6. `cd apps/client`; проверить `pnpm.cmd dev`, `pnpm.cmd build`, `pnpm.cmd lint`.
7. Свериться с таблицей этапов в разделе 5 и продолжить со следующего.
