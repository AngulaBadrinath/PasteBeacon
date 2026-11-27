# Requirements Traceability Matrix (RTM)

**Status Key:** `Planned` | `Implemented` | `Verified (Unit/Contract)` | `Verified (Live PostgreSQL)` | `Verified (Browser E2E)` | `Not Verified`  

| Req ID | Source | Priority | Design Decision | Implementation Component | Test Case | Evidence of Completion | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `REQ-F-001` | PDF p.1 | P0 | `ADR-0001`, `ADR-0002` | `src/features/pastes/components/paste-create-form.tsx`, `src/app/api/pastes/route.ts` | `TC-P0-03`, `TC-P0-17` | Verified via `api-live.test.ts` + DB-backed `paste-flow.spec.ts` | `Verified (Browser E2E)` |
| `REQ-F-002` | PDF p.1–2,4 | P0 | `ADR-0002` | `src/app/api/pastes/route.ts`, `src/lib/http/origin.ts` | `TC-P0-03`, `TC-P0-04` | Verified via `origin.test.ts`, `api-live.test.ts`, `paste-flow.spec.ts` | `Verified (Browser E2E)` |
| `REQ-F-003` | PDF p.3–4; `OQ-001` | P0 | `ADR-0002`, `ADR-0007` | `src/app/p/[id]/page.tsx`, `src/app/p/[id]/not-found.tsx` | `TC-P0-05`, `TC-P0-06` | Verified via `paste-html.test.ts` + DB-backed `paste-flow.spec.ts` (`200` & `404`) | `Verified (Browser E2E)` |
| `REQ-F-004` | PDF p.2,4; `OQ-003` | P0 | `ADR-0002`, `ADR-0003` | `src/app/api/healthz/route.ts`, `src/services/paste/health-service.ts` | `TC-P0-01`, `TC-P0-02` | Verified against live Neon (`{"ok":true}`) and simulated failure (`{"ok":false}`) | `Verified (Live PostgreSQL)` |
| `REQ-F-005` | PDF p.2,5; `OQ-005` | P0 | `ADR-0002` | `src/lib/validation/paste.ts`, `src/app/api/pastes/route.ts` | `TC-P0-13`, `TC-P0-14` | Verified via `validation.test.ts` & `pastes-api.test.ts` | `Verified (Unit/Contract)` |
| `REQ-F-006` | PDF p.2,4 | P0 | `ADR-0002` | `src/app/api/pastes/route.ts` | `TC-P0-03` | Verified (`201`, JSON `id` & `url`) in `api-live.test.ts` | `Verified (Live PostgreSQL)` |
| `REQ-F-007` | PDF p.3 | P0 | `ADR-0002` | `src/app/api/pastes/[id]/route.ts`, `src/services/paste/paste-service.ts` | `TC-P0-05`, `TC-P0-07` | Verified in `api-live.test.ts` (`remaining_views`, `expires_at`, `null`) | `Verified (Live PostgreSQL)` |
| `REQ-F-008` | PDF p.3; `OQ-001` | P0 | `ADR-0004` | `src/db/repositories/paste-repository.ts` | `TC-P0-08` | Verified in `api-live.test.ts` & `paste-flow.spec.ts` (API consumes; HTML does not) | `Verified (Browser E2E)` |
| `REQ-F-009` | PDF p.3,5 | P0 | `ADR-0002`, `ADR-0004` | `src/app/api/pastes/[id]/route.ts` | `TC-P0-06`, `TC-P0-08`, `TC-P0-10` | Verified in `api-live.test.ts` (`404` JSON on missing/expired/exhausted) | `Verified (Live PostgreSQL)` |
| `REQ-F-010` | PDF p.3–5 | P0 | `ADR-0004` | `src/db/repositories/paste-repository.ts`, `src/services/paste/atomic-consumption.ts` | `TC-P0-08`, `TC-P0-09`, `TC-P0-15` | Verified (`max_views=1`, `max_views=2`, `max_views=5` under 25-req concurrency) | `Verified (Live PostgreSQL)` |
| `REQ-F-011` | PDF p.1,3,5 | P0 | `ADR-0005` | `src/services/paste/paste-service.ts`, `src/lib/time/clock.ts` | `TC-P0-10`, `TC-P0-11` | Verified in `paste-concurrency.test.ts` & `api-live.test.ts` (`59_999` vs `60_000`) | `Verified (Live PostgreSQL)` |
| `REQ-F-012` | PDF p.1,5 | P0 | `ADR-0004`, `ADR-0005` | `src/services/paste/atomic-consumption.ts` | `TC-P0-12` | Verified both orders (views-first & TTL-first) in `api-live.test.ts` | `Verified (Live PostgreSQL)` |
| `REQ-F-013` | PDF p.3–4 | P0 | `ADR-0005` | `src/lib/time/clock.ts`, `src/app/api/pastes/*`, `src/app/p/[id]/page.tsx` | `TC-P0-10`, `TC-P0-11`, `TC-P0-19` | Verified (`TEST_MODE=1` vs unset, real `created_at` preserved) in `api-live.test.ts` | `Verified (Live PostgreSQL)` |
| `REQ-F-014` | PDF p.5 | P0 | `ADR-0007`, `ADR-0008` | `src/app/page.tsx`, `src/app/p/[id]/page.tsx`, `src/features/pastes/components/*` | `TC-P0-17`, `TC-P0-18` | Verified via `tests/e2e/paste-flow.spec.ts` (`3/3` passed) | `Verified (Browser E2E)` |
| `REQ-NF-001` | PDF p.4,6 | P0 | `ADR-0003` | `src/db/client.ts` (Neon PostgreSQL) | `TC-P0-20` | Verified across separate requests & `next start` E2E against Neon | `Verified (Live PostgreSQL)` |
| `REQ-NF-002` | PDF p.5 | P0 | `ADR-0004` | `src/db/repositories/paste-repository.ts` | `TC-P0-15` | Verified (`25` parallel requests for `max_views=1` and `5`; `0` overshoot) | `Verified (Live PostgreSQL)` |
| `REQ-NF-003` | PDF p.2–4 | P0 | `ADR-0002` | `src/lib/http/json.ts` | `TC-P0-01`, `TC-P0-13` | Verified across unit, contract & live API tests | `Verified (Live PostgreSQL)` |
| `REQ-NF-004` | PDF p.2,4 | P0 | `ADR-0003`, `ADR-0012` | Neon HTTP serverless client + PK index | `TC-P0-01`, `TC-P0-21` | Local Neon latencies measured (`healthz` ~814ms, concurrency <2.1s); Vercel deploy timing pending | `Verified (Live PostgreSQL)` |
| `REQ-NF-005` | PDF p.6 | P0 | `ADR-0006` | `src/db/bootstrap.ts` + `scripts/migrate.ts` | `TC-P0-22` | Verified repeatable `db:migrate`, `sql.transaction` rollback, & 10-call bootstrap | `Verified (Live PostgreSQL)` |
| `REQ-SEC-001` | PDF p.3 | P0 | `ADR-0007`, `ADR-0009` | `src/features/pastes/components/paste-viewer.tsx`, `next.config.ts` | `TC-P0-16` | Verified in `paste-html.test.ts` + live Playwright XSS check (`__xss === undefined`) | `Verified (Browser E2E)` |
| `REQ-SEC-002` | Prompt 11 | P0 | `ADR-0003`, `ADR-0009` | Drizzle parameterized queries (`src/db/repositories/*`) | `TC-P0-23` | Verified in Drizzle `.toSQL()` + live SQL execution | `Verified (Live PostgreSQL)` |
| `REQ-SEC-003` | PDF p.6 | P0 | `ADR-0009` | `.gitignore`, `.env.example`, `src/lib/env/index.ts` | `TC-P0-24` | Verified `.env.local` gitignored & 0 secret leaks in failures | `Verified (Unit/Contract)` |
| `REQ-SEC-004` | Prompt 11 | P0 | `ADR-0009` | `src/lib/id/index.ts` (`crypto.randomBytes(16)`) | `TC-P0-25` | Verified 128-bit base64url randomness + collision retry | `Verified (Unit/Contract)` |
| `REQ-REPO-001` | PDF p.1,6 | P0 | N/A | `README.md` | `TC-P0-24` | Root `README.md` complete & verified | `Verified (Unit/Contract)` |
| `REQ-REPO-002` | PDF p.6 | P0 | `ADR-0001` | `src/` + `package.json` | `TC-P0-24` | Complete Next.js + Drizzle P0 application source | `Verified (Unit/Contract)` |
| `REQ-REPO-003` | PDF p.6 | P0 | `ADR-0002` | Static scan across `src/`, `scripts/`, `tests/` | `TC-P0-24` | Verified `0` `http(s)://localhost` URLs | `Verified (Unit/Contract)` |
| `REQ-REPO-004` | PDF p.6 | P0 | `ADR-0012` | `package.json`, `README.md` | `TC-P0-22` | `npm install`, `npm run build`, `npm run start` verified | `Verified (Browser E2E)` |
| `REQ-REPO-005` | PDF p.1,5 | P0 | `ADR-0012` | Public GitHub (`AngulaBadrinath/PasteBeacon`, `main`) & Vercel (`https://pastebeacon.vercel.app/`) | `TC-P0-21` | Live production `/api/healthz`, `/` homepage, paste workflow, security headers, and GitHub CI runs verified | `Verified (Browser E2E)` |
