# PasteBeacon Project Readiness Report

**Version:** 0.2.0 (P0 Deployed & Verified)
**Assessment Date:** 2026-11-27  
**Release Decision:** `P0 DEPLOYED — PRODUCTION VERIFIED` *(Live Vercel deployment at `https://pastebeacon.vercel.app/`, GitHub CI on `AngulaBadrinath/PasteBeacon`, and Prompt 04 local live-Neon validation all verified)*

---

## 1. Live Environment & Database Validation Summary
- **Database Driver & Connection Mode:** `@neondatabase/serverless` (`1.2.1`) HTTP driver (`neon()`) + `drizzle-orm/neon-http` (`0.45.4`) using pooled `DATABASE_URL` (`sslmode=require`, `DATABASE_URL_UNPOOLED` optional for migration tooling).
- **Schema & Migrations:** `npm run db:migrate` executed cleanly twice in sequence (repeatable). Live inspection of `public.pastes` confirmed all 8 columns, `PRIMARY KEY (id)`, all 4 `CHECK` constraints (`pastes_content_non_blank`, `pastes_ttl_positive`, `pastes_max_views_positive`, `pastes_remaining_views_non_negative`), and `idx_pastes_expires_at`.
- **Neon HTTP Transaction & Bootstrap:** Verified on live Neon that `sql.transaction([...])` rolls back atomically on failure, `pg_advisory_xact_lock` executes cleanly inside `sql.transaction([...])`, and 10 concurrent schema-bootstrap transactions in an isolated temporary schema succeed with zero lock errors.

## 2. Verification Matrix (Honest Status Taxonomy)

| Gate | Status | Measured Result |
| :--- | :--- | :--- |
| `npm run typecheck` | **Verified** | `0` errors (`tsc --noEmit`) |
| `npm run lint` | **Verified** | `0` errors, `0` warnings (`eslint .`) |
| `npm run test:coverage` | **Verified with unit/contract tests** | `13` files, `55/55` tests passed (`94.47%` Stmts, `90.29%` Branch, `100%` Funcs) |
| `npm run db:check` & `db:migrate` | **Verified against live PostgreSQL** | `SELECT 1` passed; repeatable migrations applied cleanly |
| `npm run test:db` | **Verified against live PostgreSQL** | `3` files, `13/13` tests passed (`0` skipped) including 25-req concurrency & `TEST_MODE=1` |
| `npm run test:e2e` | **Verified through browser E2E** | `3/3` Playwright Chromium tests passed (`0` skipped) against `next start` + live Neon |
| `npm run build` | **Verified** | Production Next.js build succeeds cleanly |
| GitHub Actions CI (`AngulaBadrinath/PasteBeacon`) | **Verified** | Node 22 `ci.yml` runs [`45920768191`](https://github.com/AngulaBadrinath/PasteBeacon/actions/runs/45920768191) and [`45921965710`](https://github.com/AngulaBadrinath/PasteBeacon/actions/runs/45921965710) succeeded |
| Live Vercel Deployment (`REQ-REPO-005`) | **Verified through production HTTP & browser checks** | `https://pastebeacon.vercel.app/` (`/`, `/api/healthz` `{"ok":true}`, paste create/view/consume/404, Chromium XSS check, security headers) |

## 3. Operational Limitations Documented
- **Parallel Worker Saturation on Neon Free Tier:** Running multiple Vitest integration files concurrently (`75+` simultaneous remote TLS/HTTP calls) caused transient `503` connection errors on Neon's Free Tier HTTP endpoint. Running integration files sequentially (`--no-file-parallelism` in `test:db`) while keeping 25 concurrent requests inside each concurrency test eliminates test-runner self-contention.
- **Vercel Request Payload Cap:** No arbitrary character cap is enforced by default; Vercel Serverless Functions bound request bodies to `4.5 MB` at the platform edge.
