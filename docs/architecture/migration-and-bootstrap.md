# Automatic Database Provisioning & Migration Strategy

**Version:** 0.2.0 (Prompt 02 — Validated for Neon HTTP + Drizzle)  
**Requirement Reference:** `REQ-NF-005` — *"The deployed app must start successfully without manual database migrations or shell access."* (Assignment PDF p.6)  
**Decision Reference:** [ADR-0006](file:///c:/PasteBeacon/docs/decisions/ADR-0006-automatic-migration-bootstrap.md)

---

## 1. The Serverless Cold-Start Migration Problem & Neon HTTP Validation

As documented in Drizzle/Neon production guidance (`SRC-17`), blindly calling `migrate()` unconditionally on every HTTP request creates race conditions and cold-start bloat. Furthermore, `@neondatabase/serverless` in HTTP mode (`neon()` + `drizzle-orm/neon-http`) is **stateless**:
- It does **not** support interactive multi-roundtrip transactions (`db.transaction(async (tx) => ...)`) or session-level `pg_advisory_lock` across separate HTTP calls.
- Holding a session-level advisory lock across serverless invocations risks stuck locks if a function times out.
- However, `neon()` **does** support non-interactive atomic batch transactions (`sql.transaction([...])`), in which `SELECT pg_advisory_xact_lock(...)` executes inside the same single-roundtrip transaction as DDL and automatically releases on `COMMIT`/`ROLLBACK`.

At the same time, **requiring an evaluator or operator to manually run `drizzle-kit push` over SSH after deploying violates `REQ-NF-005`**.

---

## 2. Two-Layer Zero-Shell Strategy (Build/CI Migration + Transactional Runtime Guard)

PasteBeacon resolves all constraints by combining **Layer 1 (Explicit Versioned Drizzle Migrations)** with **Layer 2 (Idempotent Transactional Runtime Readiness)**:

### Layer 1: Explicit Versioned Drizzle Migration (`npm run db:migrate` -> `scripts/migrate.ts`)
- Drizzle schema lives in `src/db/schema/pastes.ts` and version-controlled SQL migrations live in `src/db/migrations/` (generated via `npm run db:generate` / `drizzle-kit generate`).
- `npm run db:migrate` runs `scripts/migrate.ts` (`drizzle-orm/neon-http/migrator`) explicitly against `DATABASE_URL_UNPOOLED ?? DATABASE_URL` with `--env-file-if-exists=.env.local`.
- Migrations do **not** run silently inside `npm run build` (`next build`) or `.github/workflows/ci.yml`, keeping static builds and Vercel builds decoupled from database mutations.

### Layer 2: Idempotent Runtime Self-Bootstrap (`src/db/bootstrap.ts`)
If a fresh empty Neon database is connected at runtime without build-time migrations having run:
1. A lightweight module-level `schemaReadyPromise` memoizes schema initialization status within a warm isolate (never storing application paste data).
2. On the first cold-start DB check (`ensureSchemaReady()`):
   - Fast-path check: `SELECT to_regclass('public.pastes') AS exists;` (single query).
   - If `'pastes'` already exists, resolve immediately with zero DDL and zero locks.
   - If `'pastes'` is `NULL` (unprovisioned database):
     - Execute a **single atomic HTTP batch transaction** via `sql.transaction([...])`:
       1. `SELECT pg_advisory_xact_lock(84729104)` (serializes concurrent cold starts; auto-releases at transaction end)
       2. `CREATE TABLE IF NOT EXISTS pastes (...)` matching `src/db/migrations/` exact constraints (`CHECK` on `ttl_seconds`, `max_views`, `remaining_views`)
       3. `CREATE INDEX IF NOT EXISTS idx_pastes_expires_at ON pastes (expires_at) WHERE expires_at IS NOT NULL`
3. Ordinary API requests after initialization do **not** run DDL or acquire advisory locks.

---

## 3. Production vs. Preview Environment Handling
- **Production:** Configure `DATABASE_URL` (and optionally `DATABASE_URL_UNPOOLED` for CLI `drizzle-kit`) in Vercel Production env vars. Both build migration and runtime safety net work automatically.
- **Preview Deployments:** With Neon's Vercel integration or separate Neon branch `DATABASE_URL`, each preview environment initializes cleanly on first deploy/request without manual SSH.
- **Verification Criteria:** Point app at a blank PostgreSQL database -> `GET /api/healthz` ensures connectivity -> `POST /api/pastes` / `ensureSchemaReady()` works with zero manual commands; concurrent initialization calls serialize cleanly without duplicate relation errors.
