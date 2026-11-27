# Application Architecture (Modular Monolith)

**Version:** 0.1.0 (Foundation)  
**Decision Reference:** [ADR-0001](file:///c:/PasteBeacon/docs/decisions/ADR-0001-modular-monolith.md)

---

## 1. Layered Module Structure

```text
src/
├── app/                      # Next.js App Router (Presentation & HTTP Boundary)
│   ├── page.tsx              # GET / (Create Paste workstation)
│   ├── p/[id]/page.tsx       # GET /p/:id (Safe HTML viewer / 404)
│   └── api/
│       ├── healthz/route.ts  # GET /api/healthz
│       └── pastes/
│           ├── route.ts      # POST /api/pastes
│           └── [id]/route.ts # GET /api/pastes/:id
├── components/               # Reusable UI primitives & layout shell
├── features/                 # Domain-grouped UI & client helpers (pastes, future: workspace, editor)
├── services/                 # Application use-cases (orchestration, transactions, clock injection)
├── db/                       # Drizzle schema, Neon client, bootstrap/migrations, repositories
├── integrations/             # Future P4/P5 provider contracts & adapters (disabled in P0)
├── lib/                      # Pure utilities (Zod schemas, deterministic clock, ID gen, error types, HTML/CSP helpers)
├── types/                    # Shared TypeScript domain & API DTO types
└── config/                   # Validated environment config (no secrets hardcoded)
```

---

## 2. Dependency Direction Rules

1. **Presentation (`src/app/**`, `src/components/**`)** -> calls **Services (`src/services/**`)** or **API routes**, never raw `db` queries directly from client components.
2. **Route Handlers (`src/app/api/**`)** -> parse/validate HTTP input via **Zod (`src/lib/validation/*`)**, resolve request clock (`src/lib/clock.ts`), call **Services**, and serialize strict JSON responses (`src/lib/http/*`).
3. **Services (`src/services/**`)** -> enforce business invariants (TTL calculation, first-constraint-wins, error mapping) and delegate SQL to **Repositories (`src/db/repositories/*`)**.
4. **Persistence (`src/db/**`)** -> owns schema, migrations, automatic bootstrap (`src/db/bootstrap.ts`), and atomic SQL queries. Never imports from `src/app/**` or `src/components/**`.
5. **Integrations (`src/integrations/**`)** -> strictly behind TypeScript interfaces (`WebhookDispatcher`, `AiAssistProvider`, `RateLimiter`). Core paste creation/retrieval must never fail or block if optional adapters are unconfigured.

---

## 3. Request Lifecycle: Deterministic Time & Dynamic Caching

- **Cache Prevention (`P0`):** Both `GET /api/pastes/:id`, `GET /api/healthz`, and `GET /p/:id` MUST declare `export const dynamic = "force-dynamic"` and return `Cache-Control: no-store, max-age=0` so Vercel CDN or Next.js Data Cache never serves an expired or view-exhausted paste.
- **Clock Injection:** Route handlers extract `nowMs = resolveExpiryClockMs(request.headers)` (`src/lib/clock.ts`) and pass `nowMs` explicitly into `pasteService.getPasteForApi(id, nowMs)` / `createPaste(input, nowMs)`. No global `Date.now()` monkey-patching is ever used.
