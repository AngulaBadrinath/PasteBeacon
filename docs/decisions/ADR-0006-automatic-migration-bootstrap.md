# ADR-0006: Automatic Database Provisioning and Migration

**Status:** Accepted (Validated for Neon Serverless HTTP + Drizzle Migrations)  
**Date:** 2026-11-27  
**Owner:** Backend & Database Engineer / DevOps Engineer

## Context
`REQ-NF-005` mandates that the deployed app starts cleanly without manual database migrations or shell access, while serverless Drizzle guidance (`SRC-17`) warns against racing `migrate()` calls on cold starts. Additionally, `@neondatabase/serverless`'s stateless `neon()` HTTP driver does **not** support interactive transactions or session-level `pg_advisory_lock` across separate HTTP calls.

## Decision
Adopt a **two-layer zero-shell strategy** (`docs/architecture/migration-and-bootstrap.md`):
1. **Versioned Drizzle Migrations (`src/db/migrations/` + `scripts/migrate.ts`):** Run `drizzle-orm/neon-http/migrator` explicitly via `npm run db:migrate` (kept decoupled from `next build` and `.github/workflows/ci.yml` so builds never mutate production schemas implicitly).
2. **Idempotent Transactional Runtime Readiness (`src/db/bootstrap.ts`):** On first isolate DB access, check `to_regclass('public.pastes')`; only if missing, execute a single atomic HTTP batch transaction (`sql.transaction([...])`) containing `SELECT pg_advisory_xact_lock(...)` followed by `CREATE TABLE IF NOT EXISTS pastes (...)` and `CREATE INDEX IF NOT EXISTS ...`. Transaction-level advisory locks automatically release on commit/rollback—zero session lock leaks across serverless requests.

## Alternatives Considered
- **Manual `drizzle-kit push` after deploy:** Violates `REQ-NF-005` assignment requirement.
- **Session-level `pg_advisory_lock` over Neon HTTP:** Unsupported over stateless HTTP (`neon()`), and risky across pooled connections (`PgBouncer`).
- **Unconditional `migrate()` on every request:** Causes cold-start latency and concurrent lock races (`SRC-17`).

## Consequences & Trade-Offs
- **Positive:** Works out-of-the-box against a blank Neon database while keeping warm/post-init requests at ~0ms overhead.
- **Trade-Off:** Slightly more bootstrap code in `src/db/bootstrap.ts` that must remain aligned with `src/db/schema.ts` (verified via integration tests).

## Security & Operational Implications
- Advisory lock timeout/release in `finally` prevents deadlocks; database user needs `CREATE TABLE` privilege on initial bootstrap only if tables do not already exist.
