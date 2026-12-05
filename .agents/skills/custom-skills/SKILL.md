---
name: custom-skills
description: Project rules for DeviceFingerpint (fingerprint hashing, event_slug, SQLite). Use when writing backend or frontend code.
---

# DeviceFingerpint  Project Rules

## 1. Fingerprint Hashing (CRITICAL)
- SHA-256 hash includes **ONLY** these 6 fields, in this exact order:
  1. `platform`
  2. `screen_width`
  3. `screen_height`
  4. `device_pixel_ratio`
  5. `hardware_concurrency`
  6. `device_memory`
- `user_agent`, `language`, `timezone`, `touch_support` **MUST NOT** be included in the hash.
- Join fields with a newline character `\n`.
- If a value is `null`, serialize it as the literal string `"null"` (not an empty string).
- The hash is computed on the **backend** (Java), not on the frontend.

## 2. Event Slug Handling
- If `event_slug` is missing, `null`, empty, or contains only whitespace -> treat as a direct visit (`event = null`).
- If `event_slug` is provided but the Event does not exist -> return `400 Bad Request` with `{"status": "error", "errors": {"event_slug": "Event not found"}}`.

## 3. API Contract
- The JSON schema is defined in `../../../API_CONTRACT.md`.
- **Any change to JSON structure MUST be reflected in `API_CONTRACT.md` first, then in the code.**
- Error responses always follow this format:
```json
{ "status": "error", "errors": { "<field>": "<message>" } }
```

## 4. Database (SQLite + JPA)
- Dialect: org.hibernate.community.dialect.SQLiteDialect.
- raw_data field is stored as a String (JSON text), not as a native JSON type (SQLite does not support it natively via Hibernate).
- Always use busy_timeout=5000 in the JDBC URL to avoid lock errors.

## 5. Frontend (React + TS)
- The hook useFingerprint MUST collect exactly the fields defined in `fingerprint.type.ts`.
- If a field is unavailable in the browser, send `null` (not `undefined`, not 0).
- Do not use `console.log` in production code.

## Ссылки на документы проекта
- [API contract](../../../API_CONTRACT.md)
- [Project rules](../../../CONTRIBUTING.md)
- [Design Document](../../../PLAN.md)