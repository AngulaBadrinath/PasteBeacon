# PasteBeacon

> *"Share snippets. Control access. Leave no clutter."*

PasteBeacon is a developer-first content-sharing platform engineered to evolve from a reliable, assessment-compatible **Pastebin-Lite (`P0`)** service into a modular developer workspace featuring CodeMirror 6 editing (`P1`), collections (`P2`), honest privacy controls (`P2`–`P3`), version history (`P3`), developer integrations (`P4`), and opt-in AI assistance (`P5`).

---

## Features (P0 Verified Core)

- **Instant Paste Creation (`/` & `POST /api/pastes`):** Share arbitrary UTF-8 text and code snippets with verbatim whitespace, tab, newline, and Unicode preservation (empty/whitespace-only inputs rejected cleanly).
- **Optional TTL Expiration:** Configure expiration in integer seconds (`>= 1`) with presets (1 min, 5 min, 1 hr, 24 hr, 7 days) or custom durations; expired pastes return `404`.
- **Atomic Maximum View Limits:** Enforce integer `max_views` (`>= 1`) atomically via a single PostgreSQL `UPDATE ... WHERE ... RETURNING` statement with zero negative counters or concurrent overshoot.
- **Combined Constraints:** Pastes with both TTL and `max_views` become unavailable as soon as the first constraint triggers.
- **Non-Consuming Safe HTML Viewer (`/p/:id`):** Renders plain text safely via React-escaped `<pre><code>` without decrementing API view allowances (`OQ-001`).
- **Deterministic Clock Testing (`TEST_MODE=1`):** Supports `x-test-now-ms` header strictly for expiry testing when `TEST_MODE=1` is enabled.
- **Persistence Health Check (`/api/healthz`):** Verifies live Neon PostgreSQL connectivity (`{"ok":true}` / `{"ok":false}`).

---

## Architecture Overview

PasteBeacon is structured as a layered **modular monolith** (`ADR-0001`):
- `src/app/` — Next.js App Router pages (`/`, `/p/[id]`) and Route Handlers (`/api/healthz`, `/api/pastes`, `/api/pastes/[id]`).
- `src/features/pastes/` & `src/components/ui/` — Accessible dark-first / light-theme workstation UI components.
- `src/services/paste/` — Application services (`createPaste`, `getPasteForApi`, `getPasteForHtmlView`, `checkHealth`) and atomic SQL expressions.
- `src/db/` — Drizzle ORM schema (`src/db/schema/pastes.ts`), Neon HTTP client (`src/db/client.ts`), transactional schema bootstrap (`src/db/bootstrap.ts`), repositories (`src/db/repositories/paste-repository.ts`), and versioned SQL migrations (`src/db/migrations/`).
- `src/lib/` — Zod input/env validation, 128-bit CSPRNG ID generator (`node:crypto`), deterministic expiry clock, HTTP JSON/origin helpers.

---

## Security Considerations

- **XSS Prevention:** Untrusted paste text renders strictly as escaped React text nodes inside `<pre><code>`—zero `dangerouslySetInnerHTML`, paired with `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, and `X-Robots-Tag: noindex, nofollow`.
- **SQL Injection & ID Enumeration:** 100% Drizzle parameterized queries and 128-bit `crypto.randomBytes(16)` `base64url` paste IDs with collision retry.
- **Credential & Log Hygiene:** `DATABASE_URL` is server-only (browser import throws), `.env.local` is gitignored, and health/error responses never expose connection strings, credentials, or stack traces.
- **Atomic View & Expiry Integrity:** Single-statement conditional SQL prevents TOCTOU race over-reads; `Cache-Control: no-store` prevents stale CDN/browser caching.

---

## Current Implementation Status (`v0.2.0 — P0 Verified Against Live Neon PostgreSQL`)

| Component | Status | Notes |
| :--- | :--- | :--- |
| Foundation Docs, ADRs, Traceability & Antigravity Agents | **Implemented & Verified** | `docs/`, `.agents/`, `AGENTS.md` |
| Next.js App Router + TypeScript Strict + Tailwind v4 UI | **Verified through browser E2E** | `/` create/share workflow + `/p/[id]` safe plain-text viewer + `404` view |
| Zod Validation, CSPRNG IDs & Deterministic Clock | **Verified with unit/contract & live DB tests** | `src/lib/validation/paste.ts`, `src/lib/id/index.ts`, `src/lib/time/clock.ts` |
| Neon PostgreSQL + Drizzle Schema, Migrations & Bootstrap | **Verified against live PostgreSQL** | `src/db/schema/pastes.ts`, `src/db/migrations/`, `scripts/migrate.ts`, `src/db/bootstrap.ts` |
| Required P0 Endpoints (`/api/healthz`, `/api/pastes`, `/api/pastes/:id`, `/p/:id`) | **Verified against live PostgreSQL & E2E** | Atomic SQL view consumption, 25-request concurrency, `TEST_MODE=1` TTL, non-consuming HTML viewer |
| Deployment & GitHub Remote | **Not verified (Deferred)** | Prohibited until deployment authorization; P0 release gates verified locally against live Neon |
| P1 Advanced Editor (CodeMirror 6), Auth & Integrations | **Planned** | Deferred until after P0 deployment |

---

## Technology Stack & Persistence Layer

- **Framework:** Next.js `16.4.6` (App Router) + React `19.3.1` + TypeScript `5.9.3` (`strict: true`)
- **Styling & Icons:** Tailwind CSS `v4` + Lucide icons
- **Validation:** Zod
- **Persistence Layer:** **Neon PostgreSQL** (Serverless) via `@neondatabase/serverless` HTTP driver and **Drizzle ORM**
  - *Why PostgreSQL:* Vercel serverless functions are stateless and ephemeral; Neon PostgreSQL provides durable persistence across requests, single-statement atomic view-count enforcement (`UPDATE ... WHERE ... RETURNING`), `CHECK` constraints preventing negative `remaining_views`, and relational headroom for future P2–P6 workspaces/versions at `$0/month` on the Neon Free Tier.
- **Testing:** Vitest (`unit`, `contract`, `integration` + `@vitest/coverage-v8`) and Playwright (`e2e`)

---

## Local Development Setup (Windows PowerShell)

1. **Install dependencies:**
   ```powershell
   npm install
   ```
2. **Configure environment variables:**
   ```powershell
   Copy-Item .env.example .env.local
   ```
   Edit `.env.local` and set `DATABASE_URL` (normal pooled Neon application connection, server-only). Optionally set `DATABASE_URL_UNPOOLED` for direct migration tooling (`drizzle-kit` / `scripts/migrate.ts` falls back to `DATABASE_URL` when unset). Keep `TEST_MODE` unset outside test runs.
   - **Automatic CLI env loading:** `npm run db:check`, `npm run db:migrate`, `npm run test:db`, `npm run test:e2e`, and `npm run test:all` use Node.js `--env-file-if-exists=.env.local`, so local `.env.local` values are loaded automatically when present while **shell- or CI-provided environment variables always take precedence** and missing `.env.local` files in CI never cause errors.
   - **Ordinary unit & contract tests (`npm run test` / `npm run test:coverage`):** Run cleanly with zero database credentials required.
3. **Verify database connectivity & run migrations:**
   ```powershell
   npm run db:check     # Harmless SELECT 1 connectivity check (never mutates schema/data)
   npm run db:generate  # Generate Drizzle SQL migrations from src/db/schema/
   npm run db:migrate   # Apply Drizzle migrations (uses DATABASE_URL_UNPOOLED ?? DATABASE_URL)
   ```
   *Zero-shell deployment safety:* `package.json` keeps `"build": "next build"` cleanly decoupled from database mutations and provides `npm run db:migrate` (`scripts/migrate.ts`) as an explicit migration command (it does **not** run automatically inside `next build` or `.github/workflows/ci.yml`). At runtime, `ensureSchemaReady()` (`src/db/bootstrap.ts`) provides an idempotent `pg_advisory_xact_lock` single-transaction fallback if pointed at an unprovisioned database.
4. **Start the development server (port `3000`):**
   ```powershell
   npm run dev
   ```
5. **Verification & Production Commands:**
   ```powershell
   npm run typecheck
   npm run lint
   npm run test          # Unit + API/HTML contract tests (no DATABASE_URL needed)
   npm run test:watch    # Vitest watch mode
   npm run test:coverage # Unit + contract coverage report
   npm run test:db       # Live PostgreSQL integration & concurrency tests (requires DATABASE_URL)
   npm run build
   npm run test:e2e      # Playwright browser E2E suite (full persistence tests require DATABASE_URL)
   npm run test:all      # Full Vitest + Playwright run
   npm run start
   ```

---

## P0 API Examples (`curl`)

Replace `<BASE_URL>` with your deployed application URL (or local server on port `3000`):

- **Health check:**
  ```bash
  curl -sS "<BASE_URL>/api/healthz"
  # -> {"ok":true} (or {"ok":false} if DB is unreachable; always HTTP 200)
  ```
- **Create paste:**
  ```bash
  curl -sS -X POST "<BASE_URL>/api/pastes" \
    -H "Content-Type: application/json" \
    -d '{"content":"Hello PasteBeacon","ttl_seconds":60,"max_views":5}'
  # -> HTTP 201 {"id":"<id>","url":"<BASE_URL>/p/<id>"}
  ```
- **Fetch paste via API (consumes 1 view):**
  ```bash
  curl -sS "<BASE_URL>/api/pastes/<id>"
  # -> HTTP 200 {"content":"Hello PasteBeacon","remaining_views":4,"expires_at":"..."}
  ```
- **Fetch paste with deterministic clock (`TEST_MODE=1`):**
  ```bash
  curl -sS "<BASE_URL>/api/pastes/<id>" -H "x-test-now-ms: 1796000000000"
  ```
- **View paste HTML (non-consuming):**
  ```bash
  curl -i "<BASE_URL>/p/<id>"
  ```

---

## Important Design Decisions

Recorded under [`docs/decisions/`](docs/decisions/):
- **Modular Monolith (`ADR-0001`):** Clean separation between routes (`src/app`), services (`src/services`), persistence (`src/db`), pure helpers (`src/lib`), and UI (`src/features`, `src/components`).
- **Immutable P0 API Contract (`ADR-0002`):** `OQ-001` (only `GET /api/pastes/:id` consumes views; `GET /p/:id` checks availability without consuming), `OQ-003` (`GET /api/healthz` always returns HTTP `200` JSON), and `OQ-005` (reject whitespace-only content while preserving original characters verbatim).
- **Atomic View-Count Enforcement (`ADR-0004`):** Single SQL `UPDATE ... WHERE ... RETURNING` with parenthesized availability predicates guarantees exact `max_views` enforcement under concurrent load.
- **Deterministic Test Clock (`ADR-0005`):** Request-scoped `resolveExpiryNow()` honors `x-test-now-ms` strictly when `TEST_MODE=1` and strictly for expiry checks, leaving `created_at` untouched.
- **Zero-Shell Neon Migrations (`ADR-0006`):** Combines Drizzle SQL migrations (`src/db/migrations/`) with `sql.transaction([...])` + `pg_advisory_xact_lock` readiness check.
- **XSS-Safe Content Rendering (`ADR-0007`):** Escaped React text rendering inside `<pre><code>` + strict CSP headers in `next.config.ts`.
- **Infrastructure Payload Note:** No arbitrary character cap is enforced by default; Vercel Serverless Functions bound request bodies to `4.5 MB` at the platform edge.
