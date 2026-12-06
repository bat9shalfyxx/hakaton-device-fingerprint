# Project Rules (Device Fingerprint)

## Before you code
- Always read `API_CONTRACT.md` before changing any JSON structure.
- Check `CONTRIBUTING.md` for branch naming and commit format.
- If the task involves fingerprint hashing or event_slug, load the `custom-skills` skill.

## Hard rules
- NEVER push directly to `master`. Use `feature/*` branches and Pull Requests.
- DO NOT add `user_agent`, `language`, or `timezone` to the SHA-256 hash. Only the 6 fields from the contract.
- Backend: use `org.hibernate.community.dialect.SQLiteDialect` and store `rawData` as `String`.

## Commands
- Backend run: `cd apps/server && ./mvnw spring-boot:run`
- Frontend run: `cd apps/client && pnpm dev`

## Project Structure
- `apps/client/` — React 19 + Vite + TypeScript + Tailwind.
- `apps/server/` — Spring Boot 4.2 + SQLite.
- `API_CONTRACT.md` — единственный источник правды для JSON (обязательно к прочтению).
- `apps/client/src/types/fingerprint.type.ts` — типы фронтенда (зеркало контракта).
- `apps/client/src/hooks/useFingerprint.ts` — сбор данных с браузера (если уже есть).