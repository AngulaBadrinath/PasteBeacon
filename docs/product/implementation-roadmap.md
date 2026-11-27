# Technical Implementation Roadmap (Phases 0–11)

**Version:** 0.1.0 (Foundation)  
**Scope Discipline:** Phases 0–4 deliver P0 (Aganitha Assessment Compatibility) with strict boundary enforcement. Phases 5–11 deliver P1–P6 progressively without breaking P0 contracts.

---

## Phase 0: Product and Engineering Foundation *(Current Prompt 01)*
- **Objectives:** Complete competitor research, requirements traceability, brand/design specs, architecture/DB/security/testing/ops docs, ADRs, and Antigravity agents/rules/skills.
- **Dependencies:** Assignment PDF (`SRC-18`), Antigravity discovery docs (`SRC-19`).
- **Deliverables:** All `docs/`, `.agents/`, `AGENTS.md`, `README.md`, `.gitignore`.
- **Tests:** Antigravity discovery check, cross-document consistency review, zero-code-boundary audit.
- **Acceptance Conditions:** All Part 23 Definition-of-Ready checks verified.
- **Risks & Rollback:** Premature code creation -> mitigate via strict boundary checks; rollback via git clean/reset if unapproved source files appear.
- **Completion Evidence:** `docs/PROJECT-READINESS.md` + final report.

## Phase 1: P0 Database and Core Backend *(Prompt 02+)*
- **Objectives:** Initialize Next.js App Router + TypeScript strict + Drizzle ORM + Neon PostgreSQL schema, deterministic clock utility, and automatic zero-shell schema bootstrap.
- **Dependencies:** Phase 0 approved; Neon PostgreSQL connection string (`DATABASE_URL`).
- **Deliverables:** `src/db/schema.ts`, `src/db/client.ts`, `src/db/bootstrap.ts`, `src/lib/clock.ts`, `src/services/paste-service.ts`, `drizzle/` migrations.
- **Tests:** Unit tests for clock & validation; integration tests for schema bootstrap and atomic SQL view consumption.
- **Acceptance Conditions:** Concurrent `max_views = 1` test allows exactly 1 success and rejects all others cleanly; zero negative `remaining_views`.
- **Risks & Rollback:** Cold-start DDL race -> mitigate with `pg_advisory_lock` + idempotent DDL; rollback via Drizzle down/reset on branch DB.

## Phase 2: P0 API Contract Implementation
- **Objectives:** Implement `GET /api/healthz`, `POST /api/pastes`, `GET /api/pastes/:id` with Zod validation and exact HTTP/JSON contracts.
- **Dependencies:** Phase 1 core service & DB layer.
- **Deliverables:** `src/app/api/healthz/route.ts`, `src/app/api/pastes/route.ts`, `src/app/api/pastes/[id]/route.ts`, `src/lib/validation/paste.ts`.
- **Tests:** API contract tests covering `200`/`201`, `400`/`422`, `404`, `Content-Type: application/json`, `TEST_MODE=1` + `x-test-now-ms`.
- **Acceptance Conditions:** Every P0 API requirement (`REQ-F-001`..`REQ-F-012`) verified against real Postgres.
- **Risks & Rollback:** Host header/domain mismatch in returned `url` -> derive origin safely from request headers / `NEXT_PUBLIC_APP_URL` without `localhost` hardcoding.

## Phase 3: P0 Web Application and Sharing Flow
- **Objectives:** Implement `/` (Create Paste + success banner), `/p/[id]` (safe HTML paste viewer + 404 unavailable page), shared layout, dark/light workstation styling.
- **Dependencies:** Phase 2 API routes.
- **Deliverables:** `src/app/page.tsx`, `src/app/p/[id]/page.tsx`, `src/app/not-found.tsx`, `src/components/paste/*`.
- **Tests:** Playwright E2E tests for create -> share URL -> view -> expire/exhaust -> XSS payload neutralization (`<script>alert(1)</script>`).
- **Acceptance Conditions:** Zero script execution on rendered XSS payloads; responsive mobile & desktop flows work end-to-end.
- **Risks & Rollback:** Next.js route caching serving stale paste after view exhaustion -> enforce `export const dynamic = 'force-dynamic'` and `Cache-Control: no-store`.

## Phase 4: Automated Evaluation Compatibility
- **Objectives:** Run full repository hygiene checks, concurrency load tests, GitHub Actions CI, Vercel preview/production deployment verification, and production smoke tests.
- **Dependencies:** Phases 1–3 complete.
- **Deliverables:** `.github/workflows/ci.yml`, `tests/contract/*`, `tests/e2e/*`, `tests/security/*`, updated `README.md`.
- **Tests:** Full Vitest + Playwright + concurrency + repository hygiene script (`localhost` grep, secret scan).
- **Acceptance Conditions:** Live Vercel URL passes automated grader simulation cleanly with zero manual shell migrations.

## Phase 5: Premium Developer Experience & Editor *(P1)*
- **Objectives:** Lazy-loaded CodeMirror 6 editor, Shiki/Lezer syntax highlighting, language auto-detect, Markdown sanitized preview, `/raw/[id]`, theme switcher, bot-safe interstitial for view-limited HTML views.
- **Dependencies:** Phase 4 P0 sign-off.
- **Tests:** Bundle size check, Markdown XSS sanitization suite, Playwright editor + a11y (`axe`) tests.

## Phase 6: Personal Workspace & Content Management *(P2)*
- **Objectives:** Authentication, user-owned pastes, dashboard, collections, tags, PostgreSQL FTS search, Argon2id password-protected pastes, client-side secret leak warning.
- **Dependencies:** Phase 5.
- **Tests:** Auth/IDOR authorization tests, Argon2id verification tests, search & filter integration tests.

## Phase 7: Security & Advanced Sharing *(P3)*
- **Objectives:** Opt-in browser WebCrypto AES-256-GCM `#key` E2EE, burn-after-reading confirmation flow, relational `paste_versions` + diff viewer, shared workspaces, RBAC, audit logs, secure deletion.
- **Dependencies:** Phase 6.
- **Tests:** Network-payload zero-knowledge verification, RBAC matrix tests, revision restore tests.

## Phase 8: API Ecosystem & Integrations *(P4)*
- **Objectives:** Versioned `/api/v1/*`, OpenAPI spec, scoped PATs, CLI package, HMAC-signed webhooks, GitHub/GitLab/Slack/Discord adapters, embeds, MCP adapter.
- **Dependencies:** Phase 6/7.
- **Tests:** OpenAPI schema validation, webhook signature tests, PAT scope enforcement tests.

## Phase 9: AI-Assisted Developer Tools *(P5)*
- **Objectives:** Provider-independent AI interface, explicit consent & secret-scan warning UI, explain/summarize/format actions, optional BYOK or configured provider, `AI_ENABLED` kill switch.
- **Dependencies:** Phase 5/6.
- **Tests:** Zero-auto-transmission test, disabled-AI smoke test, consent gate E2E test.

## Phase 10: Operations, Scaling & Production Maturity *(P6)*
- **Objectives:** Optional Upstash Redis rate limiting/caching, scheduled expired-paste cleanup cron, structured observability/OpenTelemetry, optional S3 attachments, self-hosting Docker/Compose.
- **Dependencies:** Phases 5–9.
- **Tests:** Rate-limit burst tests, retention purge verification, self-host container smoke test.

## Phase 11: Final Assessment, Deployment & Interview Walkthrough
- **Objectives:** Finalize production telemetry, verify traceability matrix 100%, update `docs/interview/technical-walkthrough.md` with real measured metrics and post-implementation lessons.
- **Completion Evidence:** Signed-off `PROJECT-READINESS.md` & live production audit report.
