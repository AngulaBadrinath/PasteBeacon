# Deployment Runbook

**Version:** 0.1.0 (Foundation)  
**Target Platform:** Vercel + Neon PostgreSQL

---

## 1. Prerequisites (Executed in Prompt 02+ Deployment Phase)
- Neon PostgreSQL project created (`DATABASE_URL` pooled connection string copied).
- Vercel project linked to GitHub repository `pastebeacon`.
- Required environment variables configured in Vercel (Production + Preview scopes).

## 2. Automated Schema Provisioning (Zero Manual Shell Access)
1. During build/CI (`npm run db:migrate` via `scripts/migrate.ts`), Drizzle applies versioned SQL migrations from `src/db/migrations/` if `DATABASE_URL` (or `DATABASE_URL_UNPOOLED`) is present. If `DATABASE_URL` is absent during `next build`, the build completes cleanly without crashing.
2. On first runtime request to any DB-backed endpoint, `ensureSchemaReady()` (`src/db/bootstrap.ts`) checks `to_regclass('public.pastes')` once per warm isolate and, only if missing, creates the P0 schema inside a single atomic `sql.transaction([...])` guarded by `pg_advisory_xact_lock` (`ADR-0006`)—no session locks are held across HTTP requests.
3. **No SSH or manual `psql` command is ever required after deployment.**

## 3. Post-Deploy Verification Checklist
1. `curl -i https://<your-app>.vercel.app/api/healthz` -> Expect `200` + `{"ok":true}`.
2. Create paste via `POST /api/pastes` with `max_views: 1` -> verify returned `url` domain matches deployed domain (never `localhost`).
3. Visit returned `/p/<id>` in browser -> verify readable rendered content.
4. Fetch `/api/pastes/<id>` -> verify `200` once, then `404` JSON on subsequent fetch.

## 4. Rollback Procedure
- **Application Rollback:** Promote previous known-good deployment instantaneously in Vercel Dashboard (`Deployments -> Promote to Production`).
- **Database Safety:** Migrations follow additive expand-and-contract rules so older deployments remain compatible with newer schema additions during rollback.
