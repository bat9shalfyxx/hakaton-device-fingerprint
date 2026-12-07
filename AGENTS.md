# Project Rules (Device Fingerprint)

## Before you code
- Always read [API_CONTRACT.md](./API_CONTRACT.md) before changing any JSON structure.
- Check [CONTRIBUTING.md](./CONTRIBUTING.md) for branch naming and commit format.
- If the task involves fingerprint hashing or event_slug, load the `custom-skills` skill.

## Hard rules
- NEVER push directly to `master`. Use `feature/*` branches and Pull Requests.
- DO NOT add `user_agent`, `language`, or `timezone` to the SHA-256 hash. Only the 6 fields from the contract.
- Backend: use `org.hibernate.community.dialect.SQLiteDialect` and store `rawData` as `String`.
- Frontend: do not calculate the hash on the client side. Send raw data to the backend.

## Commands
- Backend run: `cd apps/server && ./mvnw spring-boot:run`
- Frontend run: `cd apps/client && pnpm dev`

## Project Structure
- `apps/client/` — React 19 + Vite + TypeScript + Tailwind.
  - `src/pages/` — Page components (Landing, Event, Admin, NotFound).
  - `src/layouts/` — Layout wrappers (PublicLayout, AdminLayout).
  - `src/components/` — Reusable UI components (admin widgets, shared UI).
  - `src/hooks/` — React hooks for state and data fetching (useVisits, useEvents, useFingerprint).
  - `src/lib/` — Pure logic and utilities (api.ts, fingerprint.ts, format.ts, qr.ts).
  - `src/types/` — TypeScript interfaces mirroring the API contract.
- `apps/server/` — Spring Boot 4.2 + SQLite.
- [API_CONTRACT.md](./API_CONTRACT.md) — Single source of truth for JSON (must read).
- `apps/client/src/types/fingerprint.type.ts` — Frontend types (mirror of the contract).

## UI Guidelines (Tailwind)
- **Style:** Minimalism, clean lines, lots of whitespace (Минимализм, чистые линии).
- **Colors:** Primary — blue (`text-blue-600`, `bg-blue-600`), background — `bg-gray-50` / `bg-white`, text — `text-gray-900` / `text-gray-500`.
- **Fonts:** System sans-serif (Tailwind default).
- **Border Radius:** `rounded-lg` (8px) for cards, buttons, and inputs.
- **Shadows:** Soft shadows (`shadow-sm`).
- **Spacing:** Inside cards `p-6`, between blocks `gap-6` or `mb-6`.
- **Icons:** Use `lucide-react`. Icon size in buttons — `w-4 h-4`, in headings — `w-5 h-5`.
- **Responsiveness:** All pages must be mobile-friendly (use `flex-col` on mobile, `flex-row` on desktop).

### Additional UI Rules:
- **Container:** Limit content width on desktop (`max-w-7xl mx-auto w-full px-4`).
- **Buttons:** 
  - Primary: `bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2`.
  - Secondary: `bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors`.
- **States:** All clickable elements (buttons, table rows) must have `hover:` and `focus:` states (e.g., `focus:ring-2 focus:ring-blue-500 outline-none`).
- **Errors & Empty States:** Use red for errors (`text-red-600`, `bg-red-50`), gray text centered for empty lists.
- **Tables (Admin):** Wrap tables in a container with `overflow-x-auto` (prevent mobile layout break). Headers with `bg-gray-100`, cells with `border-b`.