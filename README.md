# PasteBeacon

> Share snippets. Control access. Leave no clutter.

[![CI](https://github.com/AngulaBadrinath/PasteBeacon/actions/workflows/ci.yml/badge.svg)](https://github.com/AngulaBadrinath/PasteBeacon/actions/workflows/ci.yml)
![Next.js 16.4](https://img.shields.io/badge/Next.js-16.4-000000?logo=nextdotjs)
![TypeScript 5.9](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)

PasteBeacon is a developer-focused ephemeral text-sharing platform for creating and sharing temporary text or code snippets with optional TTL expiration and atomic maximum-view limits.

- **Live application:** https://pastebeacon.vercel.app/
- **Health endpoint:** https://pastebeacon.vercel.app/api/healthz
- **Source code:** https://github.com/AngulaBadrinath/PasteBeacon
- **GitHub Actions CI:** https://github.com/AngulaBadrinath/PasteBeacon/actions

---

## Product Overview

Developers frequently share stack traces, log excerpts, configuration snippets, and scratch notes that should not remain accessible indefinitely. PasteBeacon stores user-submitted UTF-8 content in PostgreSQL and assigns each paste a cryptographically random share URL alongside two optional, independently composable lifecycle bounds:

- **Time-to-live (`ttl_seconds`):** Automatically expires the paste once its deadline passes.
- **Maximum views (`max_views`):** Limits how many successful API fetches can retrieve the paste before it becomes unavailable.

HTML viewing (`GET /p/:id`) and programmatic retrieval (`GET /api/pastes/:id`) have **intentionally distinct semantics**:
- Visiting `GET /p/:id` checks availability and renders escaped text in the browser **without consuming** an API view.
- Calling `GET /api/pastes/:id` atomically checks availability and **consumes one view** inside a single PostgreSQL statement.

---

## Implemented Features (`v0.2.0`)

| Feature | Description |
| :--- | :--- |
| Instant paste creation | Create text or code snippets through the web UI (`/`) or `POST /api/pastes` |
| Verbatim content | Reject empty/whitespace-only inputs while preserving all characters, tabs, newlines, and Unicode verbatim |
| TTL expiration | Optional integer duration (`>= 1` second) via UI presets or custom input; expired pastes return `404` |
| Maximum views | Optional integer API retrieval cap (`>= 1`) enforced per paste |
| Atomic consumption | Single-statement SQL `UPDATE ... WHERE ... RETURNING` prevents concurrent view overshoot |
| Combined constraints | Pastes with both TTL and `max_views` become unavailable as soon as either limit triggers |
| Safe HTML sharing | Dedicated share pages (`/p/:id`) render untrusted text strictly as escaped React text nodes |
| Health endpoint | `GET /api/healthz` reports database connectivity as JSON (`{"ok":true}` / `{"ok":false}`) |
| Dark/light themes | Built-in workstation UI theme toggle across create, view, and unavailable states |

---

## Architecture Overview

PasteBeacon is organized as a layered modular monolith on Next.js App Router backed by Neon Serverless PostgreSQL (`@neondatabase/serverless`) and Drizzle ORM:

```mermaid
flowchart TD
    U[Browser / API Client]
    N[Next.js App Router]
    UI[Paste Creation & Viewer UI]
    API[API Route Handlers]
    S[Paste Service Layer]
    R[Paste Repository]
    D[(Neon PostgreSQL)]

    U --> N
    N --> UI
    N --> API
    UI --> S
    API --> S
    S --> R
    R --> D
```

### Repository Layout

| Directory | Responsibility |
| :--- | :--- |
| `src/app/` | Next.js App Router pages (`/`, `/p/[id]`) and API Route Handlers (`/api/healthz`, `/api/pastes`, `/api/pastes/[id]`) |
| `src/features/` | Product UI modules (`paste-create-form.tsx`, `paste-viewer.tsx`) |
| `src/components/` | Reusable UI primitives (`header.tsx`, `copy-button.tsx`, `theme-toggle.tsx`, `beacon-logo.tsx`) |
| `src/services/` | Domain services (`createPaste`, `getPasteForApi`, `getPasteForHtmlView`, `checkHealth`) and atomic SQL predicates |
| `src/db/` | Drizzle schema (`pastes.ts`), Neon HTTP client (`client.ts`), transactional schema bootstrap (`bootstrap.ts`), repository, and SQL migrations (`src/db/migrations/`) |
| `src/lib/` | Zod request/env validation, 128-bit `node:crypto` ID generator, deterministic test clock, origin resolver, and JSON HTTP helpers |
| `scripts/` | Explicit CLI scripts for DB connectivity check (`db-check.ts`) and Drizzle migrations (`migrate.ts`) |
| `tests/` | Unit (`tests/unit/`), API/HTML contract (`tests/contract/`), live Postgres integration/concurrency (`tests/integration/`), and Playwright E2E (`tests/e2e/`) |

---

## Data Lifecycle

1. A client submits paste content with optional `ttl_seconds` and `max_views` via `/` or `POST /api/pastes`.
2. Zod validates the payload (`content` must contain at least one non-whitespace character; optional `ttl_seconds` and `max_views` must be positive integers).
3. `src/lib/id/index.ts` generates a 128-bit `crypto.randomBytes(16)` `base64url` identifier with collision retry.
4. `src/services/paste/paste-service.ts` computes `expires_at` (`now + ttl_seconds * 1000`) when a TTL is set.
5. `insertPasteRecord` persists the row to PostgreSQL and returns `{ id, url }`, deriving the origin dynamically from `NEXT_PUBLIC_APP_URL` or incoming request headers.
6. Opening `/p/:id` validates availability without decrementing `remaining_views` and renders the text safely.
7. Requesting `GET /api/pastes/:id` executes an atomic check-and-decrement update in PostgreSQL and returns `content`, updated `remaining_views`, and `expires_at`.
8. When TTL elapses or `remaining_views` reaches `0`, subsequent HTML and API requests both return HTTP `404` without exposing content.

---

## Database Design

Schema defined in `src/db/schema/pastes.ts` and `src/db/migrations/0000_short_maestro.sql`:

| Column | Type | Nullable | Default / Notes |
| :--- | :--- | :--- | :--- |
| `id` | `text` | `NOT NULL` | `PRIMARY KEY` (128-bit `base64url` CSPRNG identifier) |
| `content` | `text` | `NOT NULL` | Verbatim snippet payload |
| `ttl_seconds` | `integer` | `NULL` | Optional TTL duration in seconds |
| `max_views` | `integer` | `NULL` | Optional configured API view limit |
| `remaining_views` | `integer` | `NULL` | `NULL` indicates unlimited views |
| `expires_at` | `timestamp with time zone` | `NULL` | `NULL` indicates no expiration |
| `created_at` | `timestamp with time zone` | `NOT NULL` | `DEFAULT now()` |
| `updated_at` | `timestamp with time zone` | `NOT NULL` | `DEFAULT now()` |

**Constraints & Indexes:**
- `pastes_content_non_blank`: `CHECK (char_length(btrim(content)) > 0)`
- `pastes_ttl_positive`: `CHECK (ttl_seconds IS NULL OR ttl_seconds >= 1)`
- `pastes_max_views_positive`: `CHECK (max_views IS NULL OR max_views >= 1)`
- `pastes_remaining_views_non_negative`: `CHECK (remaining_views IS NULL OR remaining_views >= 0)`
- `idx_pastes_expires_at`: Partial B-tree index on `expires_at` (`WHERE expires_at IS NOT NULL`)

---

## Atomic Concurrency Design

A naive `SELECT -> check -> UPDATE` sequence leaks extra views when concurrent requests arrive at the same boundary (`remaining_views = 1`). PasteBeacon eliminates this TOCTOU race by performing availability verification and consumption inside a single PostgreSQL `UPDATE ... RETURNING` statement (`src/services/paste/atomic-consumption.ts`):

```sql
UPDATE pastes
SET remaining_views = CASE
  WHEN remaining_views IS NOT NULL THEN remaining_views - 1
  ELSE NULL
END,
updated_at = now()
WHERE id = $1
  AND (expires_at IS NULL OR expires_at > $2)
  AND (remaining_views IS NULL OR remaining_views > 0)
RETURNING id, content, remaining_views, expires_at;
```

Parenthesizing both `(expires_at IS NULL OR expires_at > $2)` and `(remaining_views IS NULL OR remaining_views > 0)` prevents SQL `AND`/`OR` precedence bugs. Under concurrent load on `max_views = 1`, PostgreSQL row-level locking allows exactly one request to receive HTTP `200` with `remaining_views: 0`; every competing or subsequent request matches zero rows and returns HTTP `404`.

---

## Local Development Setup

### Prerequisites

- Node.js `22.x`
- npm `11.x` (or compatible)
- Git
- A Neon PostgreSQL (or PostgreSQL) connection string for database-backed runtime, integration tests, and persistence E2E

### Install

```bash
git clone https://github.com/AngulaBadrinath/PasteBeacon.git
cd PasteBeacon
npm ci
```

### Configure

Copy `.env.example` to `.env.local` (`.env.local` is gitignored and must remain private):

```powershell
Copy-Item .env.example .env.local
```

| Variable | Purpose | Required |
| :--- | :--- | :--- |
| `DATABASE_URL` | Pooled PostgreSQL application connection string (`?sslmode=require`) | Yes for DB-backed operations |
| `DATABASE_URL_UNPOOLED` | Optional direct connection string for migration CLI tooling (`scripts/migrate.ts` falls back to `DATABASE_URL`) | Optional |
| `TEST_MODE` | Set to `1` in test environments only to honor `x-test-now-ms` for deterministic expiry checks | Tests only; **unset in production** |
| `NEXT_PUBLIC_APP_URL` | Optional canonical public base URL override (derived dynamically from request headers when unset) | Optional |
| `MAX_PASTE_BYTES` | Optional maximum UTF-8 content size in bytes | Optional |

Database CLI commands (`db:check`, `db:migrate`, `test:db`, `test:e2e`, `test:all`) use Node.js `--env-file-if-exists=.env.local` so `.env.local` loads locally without overriding shell- or CI-supplied variables.

### Migrate & Run

```bash
npm run db:check    # Runs SELECT 1 connectivity verification
npm run db:migrate  # Applies Drizzle SQL migrations from src/db/migrations/
npm run dev         # Starts Next.js development server on port 3000
```

`npm run build` (`next build`) is explicitly decoupled from `npm run db:migrate` and never modifies the database implicitly during build or CI. As a runtime cold-start safeguard against an empty database, `ensureSchemaReady()` (`src/db/bootstrap.ts`) checks `to_regclass('public.pastes')` once per warm isolate and initializes the schema inside a single atomic `sql.transaction([...])` serialized by `pg_advisory_xact_lock`.

---

## API Reference

### `GET /api/healthz`

Returns database health status with `Cache-Control: no-store, max-age=0`. Always returns HTTP `200` with JSON:

```json
{
  "ok": true
}
```

When persistence is unavailable, the endpoint returns HTTP `200` with `{"ok":false}` without leaking connection details.

### `POST /api/pastes`

Creates a paste. Requires `Content-Type: application/json` (`415` otherwise). Both `ttl_seconds` and `max_views` are optional positive integers (`>= 1`); omit them when not needed. Empty or whitespace-only `content` returns `400`, while valid `content` is preserved verbatim.

**Request:**

```json
{
  "content": "Hello from PasteBeacon",
  "ttl_seconds": 3600,
  "max_views": 5
}
```

**Response (`201 Created`):**

```json
{
  "id": "example-generated-id",
  "url": "https://pastebeacon.vercel.app/p/example-generated-id"
}
```

Malformed JSON or validation failures return HTTP `400` JSON with `{ "error": "..." }`.

### `GET /api/pastes/:id`

Checks availability and atomically consumes one API view if `max_views` was configured (`Cache-Control: no-store, max-age=0`).

**Response (`200 OK`):**

```json
{
  "content": "Hello from PasteBeacon",
  "remaining_views": 4,
  "expires_at": "2026-11-27T12:00:00.000Z"
}
```

- `remaining_views` is `null` when no view limit was set, and `0` on the final permitted API fetch.
- `expires_at` is `null` when no TTL was set.
- Missing, expired, or view-exhausted pastes return HTTP `404` JSON.
- Database outages return HTTP `503` JSON rather than a misleading `404`.

### `GET /p/:id`

Renders an HTML page displaying the paste text safely without consuming an API view. Returns HTTP `404` when the paste is missing, expired, or exhausted.

---

## Testing & Verification

| Command | Scope | Database Required |
| :--- | :--- | :--- |
| `npm run typecheck` | TypeScript strict type checking (`tsc --noEmit`) | No |
| `npm run lint` | ESLint static rules (`eslint .`) | No |
| `npm run test` | Vitest unit and HTTP/HTML contract suites | No |
| `npm run test:coverage` | Unit and contract suites with V8 coverage | No |
| `npm run test:db` | Live PostgreSQL integration, atomic concurrency, and `TEST_MODE=1` TTL boundary tests | Yes |
| `npm run test:e2e` | Playwright Chromium browser workflow, XSS check, and `404` states | Full flow requires DB |
| `npm run test:all` | Full Vitest + Playwright verification chain | Yes |
| `npm run build` | Production Next.js build (`next build`) | No |

GitHub Actions (`.github/workflows/ci.yml`) runs `npm ci`, `npm run typecheck`, `npm run lint`, `npm run test:coverage`, and `npm run build` on Node.js `22` for pushes and pull requests targeting `main` (it does not run live Neon concurrency suites).

Local live-Neon validation (Prompt 04) previously verified `55/55` unit and contract tests (`13` files), `13/13` live PostgreSQL integration and 25-request concurrency tests, and `3/3` Playwright E2E tests with zero skips. Live HTTP and Chromium checks against `https://pastebeacon.vercel.app/` also verified `/api/healthz`, paste creation, non-consuming `/p/:id` rendering, non-execution of `<script>` text, final API view consumption (`remaining_views: 0`), `404` on exhaustion, and security headers.

---

## Deployment

- **Hosting:** Vercel (`https://pastebeacon.vercel.app/`)
- **Persistence:** Neon Serverless PostgreSQL (`c-9.us-east-2.aws.neon.tech`, pooled connection)
- **Production Branch:** `main`
- **Runtime Configuration:** Server-only `DATABASE_URL` configured for Production; `TEST_MODE` is unset in production so real wall-clock time (`new Date()`) applies.
- **Observed Response Routing:** Production headers show Vercel function execution in `iad1` via `x-vercel-id`. Preview database branch isolation is not configured as part of the P0 deployment baseline.

---

## Security & Limitations

- **XSS & Content Headers:** Untrusted paste content is rendered strictly via React escaped text nodes inside `<pre><code>` (zero `dangerouslySetInnerHTML`). `next.config.ts` applies `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, and `Content-Security-Policy` globally, plus `X-Robots-Tag: noindex, nofollow` and `Cache-Control: no-store, max-age=0` on `/p/:path*`.
- **Credential Hygiene:** `DATABASE_URL` is validated lazily on the server and never exposed to client bundles; `.env.local` is gitignored.
- **Access & Privacy Model:** PasteBeacon P0 provides no user accounts, login, private paste library, or client-side end-to-end encryption. Anyone with an active share URL can read the paste until TTL expiration or view exhaustion. **Do not store passwords, API tokens, or sensitive secrets in pastes.**
- **Payload Bound:** Vercel Serverless Functions cap request bodies at `4.5 MB` at the platform edge unless `MAX_PASTE_BYTES` is set lower.
- **License:** No `LICENSE` file is currently included in this repository.

---

## Roadmap (Planned — Not Implemented in P0)

- **P1:** Lazy-loaded CodeMirror 6 editor, syntax highlighting, and sanitized Markdown preview
- **P2:** User authentication, personal paste collections, and Argon2id password protection
- **P3:** Paste versioning and optional client-side WebCrypto E2EE mode
- **P4:** Scoped API tokens, CLI, and outbound webhooks
- **P5:** Opt-in, user-triggered AI developer assistance
